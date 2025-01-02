// import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { StorageService } from 'src/app/shared/services/storage.service';

@Component({
    selector: 'app-pay-advices',
    templateUrl: './pay-advices.component.html',
    styleUrls: ['./pay-advices.component.css'],
    standalone: false
})
export class PayAdvicesComponent implements OnInit {


  payAdvices: any;
  clients: any;
  invoiceItems: any;

  clientFilter: string = "";
  startFilter: string ;
  endFilter: string
  ;
  refEdit: number ;


  selectedClient: number;

  page = 1;
  pageSize = 25;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  paymentRefNo:any;

  loading2: boolean;
  agencyId:string;
  workerId: any;
  activeAdvice: any;

  constructor(
    private activateRoute: ActivatedRoute,
    private router: Router,
    private toast: ToastrService,
    private agencyService: AgencyService,
    private modalService: NgbModal,
    private storageService: StorageService,
    // public datePipe: DatePipe
  ) { }

  ngOnInit(): void {
    this.activateRoute.params.subscribe((params) => {
      this.workerId = params["id"]
    });
    this.agencyId =this.storageService.decrypt(localStorage.getItem('agentId'));
    this.getPayAdvices();
  }

  getPayAdvices(){
    this.agencyService.viewWorkerPayAdvices(this.workerId,this.agencyId, this.page-1, this.pageSize ).subscribe(
    // this.agencyService.viewClientInvoices(1, this.page-1, this.pageSize ).subscribe(
      data => {
        console.log(data);

        this.totalItems = data.totalElements;
        this.first = data.first;
        this.last = data.last;

        if(this.page * this.pageSize > data.totalElements){
          this.showin = data.totalElements;
        }
        else{
          this.showin = this.page * this.pageSize;
        }

        this.payAdvices = data.content;

        this.payAdvices.forEach(p => {
          let total = 0;
          p.payAdviceItemResult.forEach(i=>{
            total+=i.numberOfHoursWorked;
          });
          p.units = total;

        });
        console.log(this.payAdvices)
      },
      err => {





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

    this.getPayAdvices();
  }

  openModal(modal){
    this.modalService.open(modal, {centered: true})
  };


  selectAdvice(s){
    this.activeAdvice = s;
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
