import { Component, OnInit, resource, signal, TemplateRef } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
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

@Component({
  selector: 'app-promo-code-list',
  templateUrl: './promo-code-list.component.html',
  standalone: false
})
export class PromoCodeListComponent implements OnInit {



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

  operators = [
    // { value: Operator.EQUALITY.toString(), name: 'Equals', icon: 'fas fa-equals' },
    // { value: Operator.NON_EQUALITY.toString(), name: 'Not Equals', icon: 'fas fa-not-equal' },
    // { value: Operator.CONTAINS, name: 'Contains', icon: 'fas fa-search' },
    // { value: Operator.NOT_CONTAINS, name: 'Does Not Contain', icon: 'fas fa-times' },
    { value: Operator.IN.toString(), name: 'In', icon: 'fas fa-check' },
    { value: Operator.NOT_IN.toString(), name: 'Not In', icon: 'fas fa-times' }
  ];

 
  filters = [
    {active: false, name: "Make", operators: this.operators, formControlName: "names", operatorFormControlName: "nameOperator", values: vehicleMakes, type:"selector"},
    {active: false, name: "Model", operators: this.operators, formControlName: "models", operatorFormControlName: "modelOperator", values: "", type:"text"},
    {active: false, name: "Fuel Type", operators: this.operators, formControlName: "fuelTypes", operatorFormControlName: "fuelTypeOperator", values: FuelTypesUtil.getValues(), type:"selector"},
    {active: false, name: "Vehicle Type", operators: this.operators, formControlName: "types", operatorFormControlName: "typeOperator", values: VehicleTypesUtil.getValues(), type:"selector"},
  ];

  vehicleFilterForm: FormGroup;
  selectedVehiclesPage: Page<PromoCode>;

  constructor(private promoCodeService: PromoCodeService,
    private modalService: NgbModal,
    private storageService: StorageService,
    private fb: FormBuilder,
    private toast: ToastrService,
    private assetService: AssetService
  ) {
    this.agencyId =this.storageService.decrypt(localStorage.getItem('agentId'));

   this.initVehicleFilters();
    
    console.log(this.vehicleFilterForm.value, this.agencyId)

    this.codeForm = this.fb.group({
          id : new FormControl(),
          title : [''], 
          description : [''], 
          daysHired : [''], 
          discount : ['', Validators.required],
          expiryDate : ['', Validators.required],
          startDate : ['', Validators.required],
          code : [],
          usageLimit : ['', Validators.required],
          agency : this.fb.group({
            id: [this.agencyId],
          }),
          vehicleFilter: this.vehicleFilterForm
        })
  }


      queryPickup = signal((new Date(1970,0,1)).toISOString());
      queryDropOff = signal((new Date(1970,0,2)).toISOString());
  
      vehicles = resource<Vehicle[], { queryPickup: string, queryDropOff: string }>({
          request: () => ({ queryPickup: this.queryPickup(), queryDropOff: this.queryDropOff() }),
          loader: async ({ request, abortSignal }) => {
              const data = await this.assetService.getAgencyAvailableVehicles(this.agencyId, request.queryPickup, request.queryDropOff, "", 0, 500).toPromise();
              return data.content;
          }
      });

      

  ngOnInit(): void {
    console.log(this.vehicleFilterForm.value, this.agencyId)
    this.loadPromoCodes();

    this.vehicleFilterForm.valueChanges.subscribe(()=>{
      this.getFilteredVehcles();
    })

  }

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
      typeOperator: new FormControl(Operator.IN.toString())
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
    this.assetService.getFilteredVehicles(this.vehicleFilterForm.value, 0,15)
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
      this.toast.success("Promotion cancelled");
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
    if(form.invalid) this.toast.warning("Enter required fields");

    let expiryDate = new Date(form.value.expiryDate);
    let data = form.value;
    data.expiryDate = expiryDate.toISOString();

    form.value.id ==null ?
    this.promoCodeService.createPromoCode(data)
    .subscribe((PromoCode) => {
      this.toast.success("Promotion created");
      this.modalService.dismissAll();
      this.loadPromoCodes();
    }):
    this.promoCodeService.updatePromoCode(data)
    .subscribe((PromoCode) => {
      this.toast.success("Promotion created");
      this.modalService.dismissAll();
      this.loadPromoCodes();
    })
    ;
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
    this.modalService.open(modal, {centered: true, size: 'lg'});
  }

  editCdoe(modal,code) {
    this.selectedPromotion = null;
    this.initVehicleFilters();
    this.selectedPromotion = code;
    this.codeForm.patchValue(code); 
    this.getFilteredVehcles();
    this.modalService.open(modal, {centered: true, size: 'lg'});
  }

}
