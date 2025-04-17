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
  const selectedDate = new Date(control.value);
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Set time to the start of the day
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
  statuses: string[] = ["ACTIVE", "INACTIVE"];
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
  }

  getLocations(){
    this.shiftsService.getPaginatedShiftLocations(0, 1000).subscribe(
      data => {
        this.locations = data.content;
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
    if(form.invalid) {
      this.toast.warning("Enter required fields");
      return;
    }


    let expiryDate = new Date(form.value.expiryDate);
    let startDate = new Date(form.value.startDate);
    let data = form.value;
    data.expiryDate = expiryDate.toISOString();
    data.startDate = startDate.toISOString();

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
    let startDate = new Date(date);
    const offset = startDate.getTimezoneOffset();
    startDate.setMinutes(startDate.getMinutes() - offset);
    return startDate.toISOString().slice(0,16);
  }

  editCdoe(modal,code) {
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
    this.codeForm.patchValue(code);
    this.codeForm.patchValue({
      filterType: code.vehicleFilter.vehicleIds?.length > 0 ? 'vehicles' : 'filters',
      startDate: code.startDate ? this.editTime(code.startDate) : null,
      expiryDate: code.expiryDate ? this.editTime(code.expiryDate): null,
      vehicleFilters: this.vehicleFilterForm
     });
    this.getFilteredVehcles();
    this.isEditMode = true; 
    this.vehicleFilterForm.disable(); // Set edit mode to true for editing existing promotions
    // Set edit mode to true for editing existing promotions
    console.log(this.codeForm.value );
    this.modalService.open(modal, {centered: true, size: 'lg'});
  }

}
