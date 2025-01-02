import { ActivatedRoute, Router } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { FileService } from 'src/app/shared/services/file.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { HttpResponse } from '@angular/common/http';
import * as fileSaver from 'file-saver';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-pay-slips',
    templateUrl: './pay-slips.component.html',
    styleUrls: ['./pay-slips.component.css'],
    standalone: false
})

export class PaySlipsComponent implements OnInit {

  base_url: string = environment.API_url;
  selected: Date | null;
  paySlips: any;
  startFilter: string ;
  payslipFile : any;
  workerId: any;

  page = 1;
  pageSize = 100;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  constructor(
    // private router: Router,
    private activateRoute: ActivatedRoute,
    private toast: ToastrService,
    private agencyService: AgencyService,
    private modalService: NgbModal,
    private storageService: StorageService,
    private fileService : FileService,
    //public datePipe: DatePipe,
    //private activateRoute: ActivatedRoute,
  )

  {

  }

  ngOnInit(): void {
    this.activateRoute.params.subscribe((params) => {
      this.workerId = params["id"]
    });
    this.getWorkerPaslip(this.workerId)
  }

  getWorkerPaslip(workerId){
    this.agencyService.getWorkerPaslips(workerId, this.page-1, this.pageSize ).subscribe(
      data => {
        console.log(data);
          this.paySlips =  data.content;
      },
      err => {





      }
    );
  }

  onChange(event) {
    this.payslipFile = event.target.files[0];
}


  uploadPayslip(){
    this.fileService.uploadPayslip(this.payslipFile, this.workerId, this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
      event => {
        if(event instanceof HttpResponse) {

        }
      },
      (err) => {





      }, () => {

      }
      // data => {
      //   console.log("AAAAAAAAAAAAA",data);
      // },
      // err => {
      //
      //   if(err.status == 0){
      //     this.toast.error('Network Connection Failure');
      //   }
      //   else if(err.error?.message){
      //     this.toast.error(err.error.message);
      //   }
      //   else if(err.error?.error?.message){
      //     this.toast.error(err.error.error.message);
      //   }else if(err.status == 500){
      //     this.toast.error('Internal Server Error')
      //   }
      //   else{
      //     this.toast.error('Request Failed: ' + err.status);
      //   }
      // }
    );
  }

  openModal(modal, workerId?){
    this.workerId = workerId;
    this.modalService.open(modal)
  };


}
