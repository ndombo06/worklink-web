import { AgencyService } from 'src/app/shared/services/agency.service';
import { StorageService } from './../../../shared/services/storage.service';
import { VatRateService } from './../../../shared/services/vat-rate.service';
import { ToastrService } from 'ngx-toastr';
import { Component, OnInit } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators, UntypedFormControl } from '@angular/forms';

@Component({
    selector: 'app-vat',
    templateUrl: './vat.component.html',
    styleUrls: ['./vat.component.css'],
    standalone: false
})
export class VatComponent implements OnInit {

  vatForm: UntypedFormGroup;
  currentRate:any;
  agencyId: string;
  toogle = new UntypedFormControl('', []);
  newToogleValue:any;
  settings:any;
  loading:boolean= true;

  constructor(
    private agencyService: AgencyService,
    private toast: ToastrService,
    private fb: UntypedFormBuilder,
    private storageService: StorageService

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
    this.agencyId = this.storageService.decrypt(localStorage.getItem('agentId'))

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
    this.agencyService.getAgencySettings(this.storageService.decrypt(localStorage.getItem('agentId')) ).subscribe(
      data => {
        // console.table(data);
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
        }else{
          this.currentRate = 0;
          this.loading = false;
        }
      },
      err => {
        



      }
    );


  }

}
