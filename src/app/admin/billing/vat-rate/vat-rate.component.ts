import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { OthersService } from 'src/app/shared/services/others.service';
declare var $: any;

@Component({
    selector: 'app-vat-rate',
    templateUrl: './vat-rate.component.html',
    styleUrls: ['./vat-rate.component.css'],
    standalone: false
})
export class VatRateComponent implements OnInit {

  rates: any;
  selectedRate: any;

  addForm: UntypedFormGroup;
  editForm: UntypedFormGroup;

  page = 1;
  pageSize = 20;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  constructor(
    private otherService: OthersService,
    private toast: ToastrService,
    private modalService: NgbModal,
    private fb: UntypedFormBuilder
  ) { }

  ngOnInit(): void {
    this.getVAT();
  }

  formInit(modal){
    this.addForm = this.fb.group({
      vatRate: ['', Validators.required]
    });

    this.openModal(modal);
  }

  openModal(modal) {
    this.modalService.open(modal, {centered: true});
  }

  handlePageChange(event) {

    if(event == 'next'){
      this.page += 1;
    }
    else if(event == 'prev' && this.page != 1){
      this.page -= 1;
    }

    this.getVAT();
  }

  getVAT(){
    this.otherService.getPaginatedVATRate(this.page - 1, this.pageSize).subscribe(
      data => {
        // console.table(data.content);
        this.totalItems = data.totalElements;
        this.first = data.first;
        this.last = data.last;

        if(this.page * this.pageSize > data.totalElements){
          this.showin = data.totalElements;
        }
        else{
          this.showin = this.page * this.pageSize;
        }

        this.rates = data.content;
      },
      err => {
        



      }
    );
  }

  deleteRate(){

    if(this.selectedRate.id){
      this.otherService.deleteVATRate(this.selectedRate.id).subscribe(
        resp => {
          // console.table(resp);
          this.modalService.dismissAll();
          this.getVAT();
          this.toast.success('VAT rate Deleted Successfully');
        },
        err => {
          
          if(err.status == 0){
            this.toast.error('Network Connection Failure');
          }
          else if(err.error?.message){
            this.toast.error(err.error.message);
          }else if(err.status == 500){
            this.toast.error('Internal Server Error')
          }

        }
      );
    }
    else{
      this.toast.warning('Missing Required Info');
    }
  }

  newRate(form: UntypedFormGroup){
    // console.table(form.value);

    if(form.valid){
      this.otherService.createVATRate(form.value).subscribe(
        resp => {
          // console.table(resp);
          this.modalService.dismissAll();
          this.addForm.reset();
          this.getVAT();
          this.toast.success('VAT rate Added Successfully');
        },
        err => {
          
          if(err.status == 0){
            this.toast.error('Network Connection Failure');
          }
          else if(err.error?.message){
            this.toast.error(err.error.message);
          }else if(err.status == 500){
            this.toast.error('Internal Server Error')
          }

        }
      );
    }
    else{
      this.toast.warning('Missing Required Info');
    }
  }

  updateRate(form: UntypedFormGroup){
    // console.table(form.value);

    if(form.valid){
      this.otherService.updateVATRate(form.value).subscribe(
        resp => {
          // console.table(resp);
          this.modalService.dismissAll();
          this.getVAT();
          this.toast.success('VAT rate Updated Successfully');
        },
        err => {
          
          if(err.status == 0){
            this.toast.error('Network Connection Failure');
          }
          else if(err.error?.message){
            this.toast.error(err.error.message);
          }else if(err.status == 500){
            this.toast.error('Internal Server Error')
          }

        }
      );
    }
    else{
      this.toast.warning('Missing Required Info');
    }
  }

  loadRate(ref, modal, edit){
    if(ref){
      this.rates.forEach(r => {
        if(r.id == ref){
          this.selectedRate = r;
        }
      });

      if(edit && this.selectedRate){
        this.editForm = this.fb.group({
          id: [this.selectedRate.id, Validators.required],
          vatRate: [this.selectedRate.vatRate, Validators.required]
        });
      }
    }

    if(modal){
      this.openModal(modal);
    }
  }

}
