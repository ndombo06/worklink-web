import { AgencyService } from 'src/app/shared/services/agency.service';
import { StorageService } from './../../../shared/services/storage.service';
import { VatRateService } from './../../../shared/services/vat-rate.service';
import { TaxRateService, TaxRate } from 'src/app/shared/services/tax-rate.service';
import { ToastrService } from 'ngx-toastr';
import { Component, OnInit } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators, UntypedFormControl } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TaxRateModalComponent } from './tax-rate-modal/tax-rate-modal.component';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-vat',
    templateUrl: './vat.component.html',
    styleUrls: ['./vat.component.css'],
    standalone: false
})
export class VatComponent implements OnInit {

  vatForm: UntypedFormGroup;
  currentRate: any;
  agencyId: string;
  toogle = new UntypedFormControl('', []);
  newToogleValue: any;
  settings: any;
  loading: boolean = true;

  // Tax rates management
  taxRates: TaxRate[] = [];
  taxRatesLoading: boolean = false;
  baseUrl: string = environment.API_url + environment.coreService + '/api';

  constructor(
    private agencyService: AgencyService,
    private toast: ToastrService,
    private fb: UntypedFormBuilder,
    private storageService: StorageService,
    private http: HttpClient,
    private taxRateService: TaxRateService,
    private modalService: NgbModal
  ) { }

  ngOnInit(): void {

    this.getAgencySettings();

    this.toogle.valueChanges.subscribe(newToogleValue=> {
      console.log("toogleValue", newToogleValue);
      this.newToogleValue = newToogleValue
    });

    this.vatForm = this.fb.group({
      agencyId: ['', Validators.required],
      chargeVat: ['', Validators.required],
      vatPercentage: ['', Validators.required],
      defaultTaxInclusive: [true],
      vehiclesTaxableByDefault: [true],
      addonsTaxableByDefault: [true]
    });
    // this.getVatRate();
    this.agencyId = this.storageService.decrypt(localStorage.getItem('agentId'));

    // Load tax rates when VAT is enabled
    this.toogle.valueChanges.subscribe(enabled => {
      if (enabled) {
        this.loadTaxRates();
      }
    });
  }

  sendSettings(form:UntypedFormGroup){
      this.createAgencySettings(form);
    // if(typeof this.settings == undefined){
    //   this.createAgencySettings(form);
    // }else{
    //   this.updateAgencySettings(form);
    // }

  }

  createAgencySettings(form:UntypedFormGroup){
    console.log(form.value)
    this.agencyService.createAgencySettings(form.value).subscribe(
      data => {
        console.table(data);

        this.toast.success('VAT Rate Added Successfully');

      },
      err => {
        



      }
    );


  }

  updateAgencySettings(form:UntypedFormGroup){
    console.log(form.value)
    this.agencyService.updateAgencySettings(form.value, this.settings.id).subscribe(
      data => {
        console.table(data);

        this.toast.success('VAT Rate Added Successfully');

      },
      err => {
        



      }
    );


  }

  getAgencySettings(){
    this.agencyService.getAgencySettings(this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
      data => {
        if(data){
          this.settings = data;
          this.newToogleValue = this.settings.chargeVat;
          this.currentRate = this.settings.vatPercentage;

          // Set form values for new fields with defaults
          this.vatForm.patchValue({
            defaultTaxInclusive: data.defaultTaxInclusive !== undefined ? data.defaultTaxInclusive : true,
            vehiclesTaxableByDefault: data.vehiclesTaxableByDefault !== undefined ? data.vehiclesTaxableByDefault : true,
            addonsTaxableByDefault: data.addonsTaxableByDefault !== undefined ? data.addonsTaxableByDefault : true
          });

          this.loading = false;

          // Load tax rates if VAT is enabled
          if (this.newToogleValue) {
            this.loadTaxRates();
          }
        } else {
          this.currentRate = 0;
          this.loading = false;
        }
      },
      err => {
        console.error('Error loading profile settings:', err);
        this.loading = false;
      }
    );
  }

  // Tax rates management methods
  loadTaxRates() {
    if (!this.agencyId) {
      console.error('Agency ID not available');
      return;
    }

    this.taxRatesLoading = true;
    const agencyIdNumber = parseInt(this.agencyId, 10);

    this.taxRateService.getTaxRatesByAgency(agencyIdNumber).subscribe({
      next: (data: TaxRate[]) => {
        this.taxRates = data;
        this.taxRatesLoading = false;
      },
      error: (err) => {
        console.error('Error loading tax rates:', err);
        this.taxRatesLoading = false;
        this.toast.error('Failed to load tax rates');
      }
    });
  }

  openTaxRateModal(taxRate?: TaxRate) {
    const modalRef = this.modalService.open(TaxRateModalComponent, {
      size: 'lg',
      centered: true,
      backdrop: 'static'
    });

    modalRef.componentInstance.taxRate = taxRate || null;
    modalRef.componentInstance.agencyId = parseInt(this.agencyId, 10);

    modalRef.componentInstance.taxRateUpdated.subscribe(() => {
      this.loadTaxRates();
    });

    modalRef.result.then(
      (result) => {
        // Modal closed with result
        console.log('Tax rate modal closed with result:', result);
      },
      (dismissed) => {
        // Modal dismissed
        console.log('Tax rate modal dismissed');
      }
    );
  }

  editTaxRate(rate: TaxRate) {
    this.openTaxRateModal(rate);
  }

  toggleTaxRateStatus(rate: TaxRate) {
    if (!rate.id) {
      this.toast.error('Invalid tax rate');
      return;
    }

    const action = rate.active ? 'deactivate' : 'activate';
    const operation = rate.active
      ? this.taxRateService.deactivateTaxRate(rate.id)
      : this.taxRateService.activateTaxRate(rate.id);

    operation.subscribe({
      next: () => {
        rate.active = !rate.active;
        this.toast.success(`Tax rate ${action}d successfully`);
      },
      error: (err) => {
        console.error(`Error ${action}ing tax rate:`, err);
        this.toast.error(`Failed to ${action} tax rate`);
      }
    });
  }

  deleteTaxRate(rate: TaxRate) {
    if (!rate.id) {
      this.toast.error('Invalid tax rate');
      return;
    }

    if (confirm(`Are you sure you want to delete the tax rate "${rate.name}"? This action cannot be undone.`)) {
      this.taxRateService.deleteTaxRate(rate.id).subscribe({
        next: () => {
          this.toast.success('Tax rate deleted successfully');
          this.loadTaxRates();
        },
        error: (err) => {
          console.error('Error deleting tax rate:', err);
          if (err.status === 409) {
            this.toast.error('Cannot delete tax rate as it is currently in use');
          } else {
            this.toast.error('Failed to delete tax rate');
          }
        }
      });
    }
  }

}
