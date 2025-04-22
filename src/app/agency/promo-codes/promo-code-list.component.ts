import { Component, OnInit, resource, signal, TemplateRef } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { FuelTypesUtil } from 'src/app/shared/models/FulelTypes.enum';
import { Operator } from 'src/app/shared/models/operator.enum';
import { Page } from 'src/app/shared/models/page.model';
import { PromoCode } from 'src/app/shared/models/promo-code.model';
import { VehicleTypesUtil } from 'src/app/shared/models/VehicleTypes.enum';
import { PromoCodeService } from 'src/app/shared/services/promo-code.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { vehicleMakes } from '../agency-jobs/vehicle/vehicle-make-selector/vehicle-makes';
import { Vehicle } from 'src/app/shared/models/VehicleResponse';
import { AssetService } from 'src/app/shared/services/asset.service';
import { ShiftService } from 'src/app/shared/services/shift.service';

export function futureDateValidator(control: AbstractControl): ValidationErrors | null {
  // If there's no value, don't apply this validator
  if (!control.value) {
    return null;
  }

  const selectedDate = new Date(control.value);
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Set time to the start of the day

  // Check if we're in edit mode by looking for a parent form with an ID value
  const parentForm = control.parent;
  if (parentForm && parentForm.get('id') && parentForm.get('id').value) {
    // We're editing an existing promotion, so don't validate past dates for start date
    if (control === parentForm.get('startDate')) {
      return null; // Allow any date for start date when editing
    }
  }

  return selectedDate > today ? null : { notFutureDate: true };
}

@Component({
  selector: 'app-promo-code-list',
  templateUrl: './promo-code-list.component.html',
  standalone: false,
})
export class PromoCodeListComponent implements OnInit {


  today = new Date();
  minDate : string;

  promoCodes: PromoCode[] = null;
  statuses: string[] = ["ACTIVE", "INACTIVE", "COMPLETED"];
  selectedPromoCodes: string[] = null;
  page: Page<PromoCode>;
  pageNumber: number = 0;
  pageSize: number = 25;
  sortBy: string = 'createdDate';
  directionAsc: Boolean = false;
  searchQuery: string = '';
  agencyId: any;
  codeForm: FormGroup;
  formSubmitted: false;
  selectedPromotion: any;
  isEditMode: boolean = false;

  operators = [
    // { value: Operator.EQUALITY.toString(), name: 'Equals', icon: 'fas fa-equals' },
    // { value: Operator.NON_EQUALITY.toString(), name: 'Not Equals', icon: 'fas fa-not-equal' },
    // { value: Operator.CONTAINS, name: 'Contains', icon: 'fas fa-search' },
    // { value: Operator.NOT_CONTAINS, name: 'Does Not Contain', icon: 'fas fa-times' },
    { value: Operator.IN.toString(), name: 'Include', icon: 'fas fa-check' },
    { value: Operator.NOT_IN.toString(), name: 'Exclude', icon: 'fas fa-times' }
  ];



  filters =[];

  vehicleFilterForm: FormGroup;
  selectedVehiclesPage: Page<PromoCode>;
  userType: any;
  locations: any;
  promotionTypes: any = [
    { id: 'DISCOUNT', name: 'Discount Offer' },
    { id: 'EXTRA_MILEAGE', name: 'Extra Mileage' },
    { id: 'EXTRA_DAYS', name: 'Free Days' },
    { id: 'OTHER_AWARD', name: 'Special Award' },
  ];

  constructor(private promoCodeService: PromoCodeService,
    private modalService: NgbModal,
    private storageService: StorageService,
    private fb: FormBuilder,
    private toast: ToastrService,
    private assetService: AssetService,
    private shiftsService: ShiftService
  ) {
    this.agencyId =this.storageService.decrypt(localStorage.getItem('agentId'));
    this.userType = this.storageService.decrypt(localStorage.getItem('userType'));

    this.initCodeForm();


    this.initVehicleFilters();

    console.log(this.vehicleFilterForm.value, this.agencyId)


  }


      queryPickup = signal((new Date(1970,0,1)).toISOString());
      queryDropOff = signal((new Date(1970,0,2)).toISOString());

      vehicles = resource<Vehicle[], { queryPickup: string, queryDropOff: string }>({
          request: () => ({ queryPickup: this.queryPickup(), queryDropOff: this.queryDropOff() }),
          loader: async ({ request, abortSignal }) => {
            if(this.userType == 'agency'){
              const data =  await this.assetService.getAgencyAvailableVehicles(this.agencyId, request.queryPickup, request.queryDropOff, "", 0, 500).toPromise();
              return data.content;
            }return null;
          }
      });



  ngOnInit(): void {
    this.loadPromoCodes();
    this.minDate = this.today.toISOString().slice(0, 16);
    this.getLocations();



  }

  initCodeForm(){
    this.codeForm = this.fb.group({
      id : new FormControl(),
      title : [''],
      description : [''],
      promotionType : ['DISCOUNT'],
      extraMileage : [''],
      extraDays : [''],



      filterType : [this.userType =='agency'? 'vehicles': 'filters'],
      daysHired : [0],
      discount : [0, Validators.required],
      expiryDate : ['', [Validators.required, futureDateValidator]],
      startDate : ['', [Validators.required, futureDateValidator]],
      code : [],
      usageLimit : ['', Validators.required],
      agency : this.fb.group({
        id: [this.agencyId],
      }),
      vehicleFilter: this.vehicleFilterForm
    })

    // Add promotion type-specific validation
    this.codeForm.get('promotionType').valueChanges.subscribe(type => {
      // Reset validators for all promotion type fields
      this.codeForm.get('discount').clearValidators();
      this.codeForm.get('extraMileage').clearValidators();
      this.codeForm.get('extraDays').clearValidators();

      // Set validators based on selected promotion type
      if (type === 'DISCOUNT') {
        this.codeForm.get('discount').setValidators([Validators.required]);
      } else if (type === 'EXTRA_MILEAGE') {
        this.codeForm.get('extraMileage');
      } else if (type === 'EXTRA_DAYS') {
        this.codeForm.get('extraDays').setValidators([Validators.required]);
      }

      // Update validation status
      this.codeForm.get('discount').updateValueAndValidity();
      this.codeForm.get('extraMileage').updateValueAndValidity();
      this.codeForm.get('extraDays').updateValueAndValidity();
    })
  }

  getLocations(){
    this.shiftsService.getPaginatedAgencyVehicleLocations(0, 1000).subscribe(
      data => {
        this.locations = data;
        this.filters = [
          {name: "Make", operators: this.operators, formControlName: "names", operatorFormControlName: "nameOperator", values: vehicleMakes, type:"selector"},
          {name: "Model", operators: this.operators, formControlName: "models", operatorFormControlName: "modelOperator", values: "", type:"text"},
          {name: "Fuel Type", operators: this.operators, formControlName: "fuelTypes", operatorFormControlName: "fuelTypeOperator", values: FuelTypesUtil.getValues(), type:"selector"},
          {name: "Vehicle Type", operators: this.operators, formControlName: "types", operatorFormControlName: "typeOperator", values: VehicleTypesUtil.getValues(), type:"selector"},
          {name: "Locations", operators: this.operators, formControlName: "locationIds", operatorFormControlName: "locationOperator", values: this.locations, type:"location"},
        ];
      }
    );
  }

  addCustomUser = (term) => ({id: term, name: term});
  addVehicle = (term) => ({id: term, name: term});
  selectedUserIds: number[];
  selectedVehicles = [];
  users = [];

  initVehicleFilters(){
    this.vehicleFilterForm = this.fb.group({
      selectedFilters: [],
      agencyId: [this.agencyId],
      names: new FormControl(),
      nameOperator: new FormControl(Operator.IN.toString()),
      models: new FormControl(),
      modelOperator: new FormControl(Operator.IN.toString()),
      colors: new FormControl(),
      colorOperator: new FormControl(Operator.IN.toString()),
      fuelTypes: new FormControl(),
      fuelTypeOperator: new FormControl(Operator.IN.toString()),
      types: new FormControl(),
      typeOperator: new FormControl(Operator.IN.toString()),
      vehicleIds: new FormControl() ,
      vehicleOperator:  new FormControl(Operator.IN.toString()) ,
      locationIds: new FormControl() ,
      locationOperator:  new FormControl(Operator.IN.toString()) ,
    });


  }

  loadPromoCodes(): void {
    this.page = null;
    this.promoCodeService.getPromoCodes(this.agencyId, this.selectedPromoCodes, this.searchQuery, this.pageNumber, this.pageSize, this.sortBy, this.directionAsc)
      .subscribe((page: Page<PromoCode>) => {
        this.page = page;
        this.promoCodes = page.content;
      });
  }


  getFilteredVehcles(): void {
    let selectedVehicles = this.vehicleFilterForm.value.vehicleIds?.map((vehicle) => { return {id: Number(vehicle) ,}}) || [];
    console.log(selectedVehicles);
    this.vehicleFilterForm.patchValue({
      vehicles: selectedVehicles,
    });
    this.assetService.getFilteredVehicles(this.vehicleFilterForm.value, 0,5)
      .subscribe((page: Page<PromoCode>) => {
        this.selectedVehiclesPage = page;
      });
  }

  printFilters(){
    console.log(this.filters, this.vehicleFilterForm.value.selectedFilters);
  }

  cancelPromo() {
    this.promoCodeService.deletePromoCode(this.codeForm.value.id)
    .subscribe((PromoCode) => {
      this.toast.success("Promotion ended");
      this.modalService.dismissAll();
      this.loadPromoCodes();
    });
  }


    activatePromo() {
      this.promoCodeService.activatePromoCode(this.codeForm.value.id)
      .subscribe((PromoCode) => {
        this.toast.success("Promotion activated");
        this.modalService.dismissAll();
        this.loadPromoCodes();
      });
    }


  createCode(form: FormGroup<any>) {
    console.log(form.value,"Unlimited");
    if(form.value.extraMileage == "Unlimited") form.patchValue({extraMileage: null});

    form.patchValue({vehicleFilters: this.vehicleFilterForm.value,});

    if(form.value.code == "") form.patchValue({code: null});

    // Check for form validity and mark fields as touched to show validation errors
    if(form.invalid) {
      // Mark all fields as touched to trigger validation visuals
      Object.keys(form.controls).forEach(key => {
        const control = form.get(key);
        control.markAsTouched();

        // If it's a FormGroup, mark all its controls as touched too
        if (control instanceof FormGroup) {
          Object.keys(control.controls).forEach(nestedKey => {
            control.get(nestedKey).markAsTouched();
          });
        }
      });

      // Show specific missing fields in toast message
      let missingFields = [];

      if (form.get('discount').invalid && form.value.promotionType === 'DISCOUNT') {
        missingFields.push('Discount Percentage');
      }

      if (form.get('extraDays').invalid && form.value.promotionType === 'EXTRA_DAYS') {
        missingFields.push('Number of free days');
      }

      if (form.get('extraMileage').invalid && form.value.promotionType === 'EXTRA_MILEAGE') {
        missingFields.push('Additional Mileage');
      }

      if (form.get('startDate').invalid) {
        // For editing, only check if the field is empty
        if (this.isEditMode) {
          if (!form.get('startDate').value) {
            missingFields.push('Start Date');
          }
        } else {
          missingFields.push('Start Date');
        }
      }

      if (form.get('expiryDate').invalid) {
        missingFields.push('Expiry Date');
      }

      if (form.get('usageLimit').invalid) {
        missingFields.push('Bookings Limit');
      }

      const errorMessage = missingFields.length > 0
        ? `Missing required fields: ${missingFields.join(', ')}`
        : 'Please fill in all required fields';

      this.toast.warning(errorMessage);
      return;
    }

    // Convert form dates to ISO format for API submission
    let data = { ...form.value };

    if (form.value.startDate) {
      let startDate = new Date(form.value.startDate);
      data.startDate = startDate.toISOString();
    }

    if (form.value.expiryDate) {
      let expiryDate = new Date(form.value.expiryDate);
      data.expiryDate = expiryDate.toISOString();
    }

    // Check if the promotion has an ID
    if(form.value.id == null) {
      form.patchValue({vehicleFilter: this.vehicleFilterForm.value,});

      // Create new promotion
      this.promoCodeService.createPromoCode(data)
      .subscribe((PromoCode) => {
        this.toast.success("Promotion created");
        this.modalService.dismissAll();
        this.loadPromoCodes();
      });
    } else {
      data.vehicleFilter = this.vehicleFilterForm.value;

      // Update existing promotion
      this.promoCodeService.updatePromoCode(data)
      .subscribe((PromoCode) => {
        this.toast.success("Promotion updated");
        this.modalService.dismissAll();
        this.loadPromoCodes();
      });
    }
  }

  sort(sortBy: string){
    this.pageNumber = 0;
    if(this.sortBy === sortBy) this.directionAsc = !this.directionAsc ;
    this.sortBy = sortBy;
    this.loadPromoCodes();
  }

  resetPageNumber(){
    this.pageNumber = 0;
  }

  /**
   * Search for promotions using the current filters
   */
  searchPromoCodes() {
    this.resetPageNumber();
    this.loadPromoCodes();
  }

  /**
   * Clear all search filters and reload promotions
   */
  clearFilters() {
    this.searchQuery = '';
    this.selectedPromoCodes = null;
    this.resetPageNumber();
    this.loadPromoCodes();
  }





  handlePageChange(event) {
    if(event == 'next'){
      this.pageNumber += 1;
    }else if(event == 'prev'){
      this.pageNumber -= 1;
    }
    this.loadPromoCodes();
  }

  openModal(modal){
    this.selectedPromotion = null;
    this.selectedVehiclesPage = null;
    this.getFilteredVehcles();
    this.initVehicleFilters();
    this.initCodeForm();
    this.isEditMode = false;

    this.vehicleFilterForm.enable() // Set edit mode to false for new promotions
    this.modalService.open(modal, {centered: true, size: 'lg'});
  }

  editTime(date){
    // Convert ISO date string to a format compatible with datetime-local input
    if (!date) return null;

    // Parse the ISO date string
    let startDate = new Date(date);

    // Format the date to YYYY-MM-DDThh:mm format required by datetime-local
    // We need to handle timezone offset to display the correct local time
    const offset = startDate.getTimezoneOffset();
    startDate.setMinutes(startDate.getMinutes() - offset);

    // Format to YYYY-MM-DDThh:mm (slice removes seconds and milliseconds)
    return startDate.toISOString().slice(0,16);
  }

  editCdoe(modal, code) {
    this.selectedPromotion = null;
    this.initVehicleFilters();
    this.initCodeForm();
    this.selectedPromotion = code;
    this.vehicleFilterForm.patchValue(code.vehicleFilter);
    this.vehicleFilterForm.patchValue({
      selectedFilters: this.filters.filter((filter) => {
        return filter.formControlName in code.vehicleFilter && code.vehicleFilter[filter.formControlName] != null;
      }),
    });

    // First patch the basic values
    this.codeForm.patchValue(code);

    // Format and patch the dates separately to ensure they're in the correct format
    const formattedStartDate = this.editTime(code.startDate);
    const formattedExpiryDate = this.editTime(code.expiryDate);

    console.log('Original startDate:', code.startDate);
    console.log('Formatted startDate:', formattedStartDate);

    // Then patch the dates and other specific values
    this.codeForm.patchValue({
      filterType: code.vehicleFilter.vehicleIds?.length > 0 ? 'vehicles' : 'filters',
      startDate: formattedStartDate,
      expiryDate: formattedExpiryDate,
      vehicleFilters: this.vehicleFilterForm
    });

    // For editing existing promotions, modify the validators for dates
    // Remove the future date validator for start date if it's in the past
    if (code.startDate) {
      const startDateObj = new Date(code.startDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (startDateObj < today) {
        // If start date is in the past, only require it to be present
        this.codeForm.get('startDate').setValidators([Validators.required]);
        this.codeForm.get('startDate').updateValueAndValidity();
      }
    }

    this.getFilteredVehcles();
    this.isEditMode = true;
    this.vehicleFilterForm.disable(); // Set edit mode to true for editing existing promotions

    // Log the form values to verify dates are correctly formatted
    console.log('Form values after patching:', this.codeForm.value);
    this.modalService.open(modal, {centered: true, size: 'lg'});
  }

}
