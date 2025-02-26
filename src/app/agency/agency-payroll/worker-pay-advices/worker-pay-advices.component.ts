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
    selector: 'app-worker-pay-advices',
    templateUrl: './worker-pay-advices.component.html',
    styleUrls: ['./worker-pay-advices.component.css'],
    standalone: false
})
export class WorkerPayAdvicesComponent implements OnInit {

  selected: Date | null;
  payAdvices: any;
  startFilter: string ;
  api_url: string = environment.API_url;
  payslipFile : any;
  workerId: any;
  currency = environment.currency;

  page = 1;
  pageSize = 100;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;
  agencyId: string;
  query: any;
  coreService: string = environment.coreService;


  constructor(
    private toast: ToastrService,
    private agencyService: AgencyService,
    private modalService: NgbModal,
    private storageService: StorageService,
    private fileService : FileService,
  )
  {
    this.agencyId = this.storageService.decrypt(localStorage.getItem('agentId'));

  }

  ngOnInit(): void {
    this.getAgencyWorkersforPaslip();
  }

  getAgencyWorkersforPaslip(){
    this.agencyService.getAgencyWorkersforPaslip(this.agencyId, this.page-1, this.pageSize ).subscribe(
      data => {
        console.log(data);
          this.payAdvices =  data;
      }
    );
  }

  searchAgencyWorkersforPaslip(){
    this.agencyService.searchAgencyWorkersforPaslip(this.agencyId, this.query,this.page-1, this.pageSize ).subscribe(
      data => {
        console.log(data);
          this.payAdvices =  data;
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

        };
        this.toast.info("Sucessfully uploaded.");
        this.modalService.dismissAll();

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
    console.log(workerId);
    this.workerId = workerId;
    this.modalService.open(modal, {centered: true})
  };


  downloadCSV(){
    // const data = {
    //   "agencyId": localStorage.getItem('agentId'),
    //   "date": this.selected
    // };

    // this.agencyService.downloadBacsCSV(this.selected,  localStorage.getItem('agentId') ).subscribe(
    //   data => {
    //     // this.loading2 = false;
    //     fileSaver.saveAs(data, 'report.csv');
    //     // console.log(data);
    //     //   this.payAdvices =  data;
    //   },
    //   err => {
    //
    //     if(err.status == 0){
    //       this.toast.error('Network Connection Failure');
    //     }
    //     else if(err.error?.message){
    //       this.toast.error(err.error.message);
    //     }
    //     else if(err.error?.error?.message){
    //       this.toast.error(err.error.error.message);
    //     }else if(err.status == 500){
    //       this.toast.error('Internal Server Error')
    //     }
    //     else{
    //       this.toast.error('Request Failed: ' + err.status);
    //     }
    //   }
    // );

    if(this.selected==null){
          this.toast.warning("Select day");
    }


  }
}
