import { ActivatedRoute, Router } from '@angular/router';
import { Component, Inject, OnInit } from '@angular/core';
import { DOCUMENT, DatePipe } from '@angular/common';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { FileService } from 'src/app/shared/services/file.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { HttpResponse } from '@angular/common/http';
import * as fileSaver from 'file-saver';
import { environment } from 'src/environments/environment';
import { error } from 'console';


@Component({
    selector: 'app-payslips',
    templateUrl: './payslips.component.html',
    styleUrls: ['./payslips.component.css'],
    standalone: false
})
export class PayslipsComponent implements OnInit {

  selected: Date | null;
  payAdvices: any;
  startFilter: string ;
  api_url: string = environment.API_url;
  coreService: string = environment.coreService;
  payslipFile : any;
  workerId = "";
  currency = environment.currency;

  page = 1;
  pageSize = 50;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;
  agencyId: string;
  startDate = "";
  endDate = "";
  csv: any;
  loading=false;
  download=false;
  activeAdvice: any;

  constructor(
    // private router: Router,
    private toast: ToastrService,
    private agencyService: AgencyService,
    private modalService: NgbModal,
    private storageService: StorageService,
    private fileService : FileService,
    @Inject(DOCUMENT) private document: Document
    //public datePipe: DatePipe,
    //private activateRoute: ActivatedRoute,
  )

  {

  }

  ngOnInit(): void {
    this.getAgencyPayAdvices();
    this.agencyId = localStorage.getItem('agentId');
  }

  getAgencyPayAdvices(){
    this.agencyService.getAgencyPayAdvices(this.storageService.decrypt(localStorage.getItem('agentId')), this.page-1, this.pageSize, this.workerId, this.startDate, this.endDate ).subscribe(
      data => {
        console.log(data);
          this.payAdvices =  data.content;

          this.payAdvices.forEach(e => {
            e.totalHrs = 0;
            e.payAdviceItemResult.forEach(s => {
              e.totalHrs +=s.numberOfHoursWorked;
            });
          });

          this.totalItems = data.totalElements;


        this.first = data.first;
        this.last = data.last;

        this.showin = data.numberOfElements;


      },
      err => {





      }
    );
  }

  onChange() {
    this.getAgencyPayAdvices();
  }

  onFileSelect(event) {
    this.csv = event.target.files[0];
  }

  uploadBacsSummary(){
      if(this.csv==null){
        this.toast.info('Please select a certificate to upload.');
      }
      this.fileService.uploadBacsSummary(this.csv,this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
        event => {
          if(event instanceof HttpResponse) {

          };
          this.toast.info("Sucessfully updated pay advices.");
          this.csv = null;
          this.modalService.dismissAll();

        },
        (err) => {

          if(err.status == 0){
            this.toast.error('Network Connection Failure');
          }
          else if(err.error?.message){
            this.toast.error(err.error.message);
          }
          else if(err.error?.error?.message){
            this.toast.error(err.error.error.message);
          }else if(err.status == 500){
            this.toast.error('Internal Server Error')
          }

        }, () => {

        }
      );

  }




  handlePageChange(event) {

    if(event == 'next'){
      this.page += 1;
    }
    else if(event == 'prev' && this.page != 1){
      this.page -= 1;
    }

    this.getAgencyPayAdvices();
  }


  openModal(modal){
    this.modalService.open(modal, {centered: true})
  };


  selectAdvice(s){
    this.activeAdvice = s;
  }



  getCSV(){

    if(this.selected==null){
      return this.toast.warning("Select day");
    }
    this.loading = true;
    this.agencyService.getBacsCSV(this.selected?.toLocaleDateString('sv') , this.agencyId ).subscribe(
      data => {
        this.loading = false;
        this.download = true;

      },
      error =>{
        if(error.status ==200){
          this.loading = false;
          this.download = true;
        }
        if(error.status ==404){
          this.loading = false;
          this.download = false;
        }
      }
    );
  }



  deletePayadvice(id){
    this.agencyService.deletePayadvice(id).subscribe(
      resp => {
        this.modalService.dismissAll();
        this.toast.success('Pay advice deleted successfully');
      }
    );
  }


}
