import { RatesService } from './../../../shared/services/rates.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { Component, OnInit } from '@angular/core';

@Component({
    selector: 'app-tax-code-rates',
    templateUrl: './tax-code-rates.component.html',
    styleUrls: ['./tax-code-rates.component.css'],
    standalone: false
})
export class TaxCodeRatesComponent implements OnInit {

  rates: any;
  rate: any;

  addForm: UntypedFormGroup;
  editForm: UntypedFormGroup;

  constructor(
    private toast: ToastrService,
    private fb: UntypedFormBuilder,
    private modalService: NgbModal,
    private ratesService: RatesService
  ) { }

  ngOnInit(): void {
    this.getRates();

    this.addForm = this.fb.group({
      code: ['', Validators.required],
      deduction: ['', Validators.required]
    });
  }

  getRates(){
    this.ratesService.getPaginatedTaxCodes(0, 100).subscribe(
      data => {
        // console.table(data.content);
        this.rates = data.content;
      },
      err => {
        




      }
    );
  }

  createRate(form: UntypedFormGroup){
    // console.table(form.value);

    if(form.valid){
      this.ratesService.createTaxCode(form.value).subscribe(
        resp => {
          // console.table(resp);
          this.toast.success('Rates Added Successfully');
          this.modalService.dismissAll();
          this.getRates();
        },
        err => {
          
          if(err.status == 0){
            this.toast.error('Network Connection Failure');
          }
          else if(err.error?.message){
            this.toast.error(err.error.message);
          }
          else if(err.status == 500){
            this.toast.error('Internal Server Error')
          }

        }
      );
    }
    else{
      this.toast.warning('Missing Required Info.');
    }
  }

  updateRate(form: UntypedFormGroup){
    // console.table(form.value);

    if(form.valid){
      this.ratesService.updateTaxCode(form.value).subscribe(
        resp => {
          // console.table(resp);
          this.toast.success('Rates Updated Successfully');
          this.modalService.dismissAll();
          this.getRates();
        },
        err => {
          
          if(err.status == 0){
            this.toast.error('Network Connection Failure');
          }
          else if(err.error?.message){
            this.toast.error(err.error.message);
          }
          else if(err.status == 500){
            this.toast.error('Internal Server Error')
          }

        }
      );
    }
    else{
      this.toast.warning('Missing Required Info.');
    }
  }

  loadRate(ref, modal){
    if(ref){
      this.rates.forEach(r => {
        if(r.id == ref){
          this.rate = r;
        }
      });

      this.editForm = this.fb.group({
        taxId: this.rate.id,
        code: [this.rate.code, Validators.required],
        deduction: [this.rate.deduction, Validators.required]
      });

      this.openModal(modal);
    }
  }

  openModal(modal){
    this.modalService.open(modal, {centered: true});
  }
deleteRate(rate: any): void {
  console.log('Deleting rate:', rate);

  
}
toggleRate(id: number): void {
  const rate = this.rates.find(r => r.id === id);
  if (rate) {
    rate.active = !rate.active; 
    console.log('Toggled rate:', rate);
  }
}


}


  


