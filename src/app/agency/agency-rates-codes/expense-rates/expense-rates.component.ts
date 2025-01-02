import { RatesService } from './../../../shared/services/rates.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { $ } from 'protractor';
import { concat } from 'rxjs';
import { StorageService } from 'src/app/shared/services/storage.service';

@Component({
    selector: 'app-expense-rates',
    templateUrl: './expense-rates.component.html',
    styleUrls: ['./expense-rates.component.css'],
    standalone: false
})
export class ExpenseRatesComponent implements OnInit {

  rates: any;
  rate: any;
  toggleEdit: any=false;

  addForm: UntypedFormGroup;
  editForm: UntypedFormGroup;
  agencyId: any;
  rateNames: any;

  constructor(
    private toast: ToastrService,
    private fb: UntypedFormBuilder,
    private modalService: NgbModal,
    private storageService: StorageService,
    private ratesService: RatesService
  ) { }

  ngOnInit(): void {
    this.agencyId = this.storageService.decrypt(localStorage.getItem("agentId"))

    this.getRates();
    this.getAgencyRates();


    this.addForm = this.fb.group({
      agencyId: [this.agencyId, Validators.required],
      rate: ['', Validators.required],
      expenseRateId: ['', Validators.required]
    });
    this.toggleEdit= false;
  }

  getAgencyRates(){
    this.ratesService.getPaginatedAgencyExpenseRates(this.agencyId, 0, 100).subscribe(
      data => {
        console.table(data);
        this.rates = data;
      }
    );
  }


  getRates(){
    this.ratesService.getPaginatedExpenseRates(0, 100).subscribe(
      data => {
        this.rateNames = data.content;
      }
    );
  }

  createRate(form: UntypedFormGroup){
    // console.table(form.value);

    if(form.valid){
      this.ratesService.createAgencyExpenseRate(form.value).subscribe(
        resp => {
          // console.table(resp);
          this.toast.success('Rates Added Successfully');
          this.modalService.dismissAll();
          this.getRates();
          this.ngOnInit();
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

    const input = document.getElementById("rate".concat(rateId)) as HTMLInputElement | null;

    this.editForm = this.fb.group({
      id: rateId,
      agencyId: parseInt(this.agencyId),
      name: rate.name,
      rate: input.value ?? rate.rate ,
      unit:1
    });

    let form =this.editForm;

    console.table(form);

    if(form.valid){
      this.ratesService.updateAgencyExpenseRate(form.value).subscribe(
        resp => {
          // console.table(resp);
          this.toast.success('Rates Updated Successfully');
          this.modalService.dismissAll();
          this.getRates();
          this.ngOnInit();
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
        agencyId: [this.agencyId, Validators.required],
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


