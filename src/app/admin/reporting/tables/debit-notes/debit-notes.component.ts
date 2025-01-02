import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from '../../../../shared/services/auth.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { Component, Input, OnInit } from '@angular/core';
import { IfStmt } from '@angular/compiler';
import { StorageService } from 'src/app/shared/services/storage.service';

@Component({
    selector: 'app-debit-notes',
    templateUrl: './debit-notes.component.html',
    styleUrls: ['./debit-notes.component.css'],
    standalone: false
})
export class DebitNotesComponent implements OnInit {

  //@Input('startDateFilter') startDateFilter = '';


  clientInvoiceCreditNotes: any = [];
  invoiceCreditNoteDetail: any = {};
  invoiceInfo: any;
  selectedInvoice: number;

  userType: string;

  page = 1;
  pageSize = 20;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  showNotes: boolean;
  showDetail: boolean;

  constructor(
    private agencyService: AgencyService,
    private toast: ToastrService,
    private router: Router,
    private authService: AuthService,
    private modalService: NgbModal,
    private storageService: StorageService
  ) {
    this.userType = authService.getUserType();
   }

  ngOnInit(): void {
    this.showDetail = false;
    this.getClientInvoiceCreditNotes();
    if(this.userType == 'admin'){
      this.showNotes = true;
    }
  }

  handlePageChange(event) {

    if(event == 'next'){
      this.page += 1;
    }
    else if(event == 'prev' && this.page != 1){
      this.page -= 1;
    }

    this.getClientInvoiceCreditNotes();
  }

  getClientInvoiceCreditNotes(){
    this.agencyService.getPaginatedInvoiceCreditNotes(this.page - 1, this.pageSize, this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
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

        this.clientInvoiceCreditNotes = [


        ];

      },
      err => {
        



      }
    );
  }

  loadInvoice(ref){
    this.agencyService.getInvoiceCreditNoteDetail(ref).subscribe(
      data => {

        this.invoiceCreditNoteDetail =
        {
          billTo : 'Client 1',
          billFrom : 'Agency 1',
          debitNote : 533,
          issueDate : '05/07/21',
          dueDate : '15/07/21',
          shifts : [
            {
              "id": 1,
              "shiftDate": "05/06/21",
              "units": 5,
              "rate": 60,
              "total": 200
            },
            {
              "id": 2,
              "shiftDate": "07/06/21",
              "units": 4,
              "rate": 80,
              "total": 700
            },
            {
              "id": 3,
              "shiftDate": "08/06/21",
              "units": 2,
              "rate": 30,
              "total": 400
            }],
        }; // delete this devip
        //this.invoiceCreditNoteDetail = data;  // uncomment this devip
        this.showDetail = true;
      },
      err => {
        



      }
    );


  }

  togelDetail(){
    this.showDetail = false;
  }

  openModal(modal){
    this.modalService.open(modal, {centered: true});
  }

}
