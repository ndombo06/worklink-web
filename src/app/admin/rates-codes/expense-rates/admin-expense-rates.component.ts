import { RatesService } from './../../../shared/services/rates.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { $ } from 'protractor';
import { concat } from 'rxjs';
import { timeStamp } from 'console';

@Component({
    selector: 'admin-app-expense-rates',
    templateUrl: './admin-expense-rates.component.html',
    styleUrls: ['./admin-expense-rates.component.css'],
    standalone: false
})
export class AdminExpenseRatesComponent implements OnInit {

  rates: any;
  rate: any;
  toggleEdit: any=false;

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
      name: ['', Validators.required],
      rate: [],
      unit: ['', Validators.required]
    });
    this.toggleEdit= false;
  }

  getRates(){
    this.ratesService.getPaginatedExpenseRates(0, 100).subscribe(
      data => {
        console.table(data.content);
        this.rates = data.content;
      }
    );
  }

  createRate(form: UntypedFormGroup){
    console.table(form.value);

    if(form.valid){
      this.ratesService.createExpenseRate(form.value).subscribe(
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

  updateRate(rateId){

    var rate = this.rates.find(obj => {
      return obj.id === rateId
    })

    const name = document.getElementById("name".concat(rateId)) as HTMLInputElement | null;
    const unit = document.getElementById("unit".concat(rateId)) as HTMLInputElement | null;

    this.editForm = this.fb.group({
      expenseRateId: rateId,
      name: name.value ?? rate.name,
      rate: rate.rate ,
      unit:unit.value ?? rate.unit
    });

    let form =this.editForm;

    // console.table(form);

    if(form.valid){
      this.ratesService.updateExpenseRate(form.value).subscribe(
        resp => {
          // console.table(resp);
          this.toast.success('Rates Updated Successfully');
          this.toggleEditVal(0);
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
      console.log(form);
    }
  }

  loadRate(){
    // if(ref){
    //   this.rates.forEach(r => {
    //     if(r.id == ref){
    //       this.rate = r;
    //     }
    //   });

      this.editForm = this.fb.group({
        expenseRateId: this.rate.id,
        name: [this.rate.name, Validators.required],
        rate: [this.rate.rate, Validators.required],
        unit: [this.rate.unit, Validators.required]
      });

      // this.openModal(modal);
    }

  toggleEditVal(val){
    if(this.toggleEdit == val){
      this.toggleEdit = 0;
    }else{
      this.toggleEdit = val
    }
  }

  openModal(modal){
    this.modalService.open(modal)
  }
}


