import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from '../../../../shared/services/auth.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { Component, Input, OnInit } from '@angular/core';
import { IfStmt } from '@angular/compiler';
import { StorageService } from 'src/app/shared/services/storage.service';

@Component({
    selector: 'app-credit-notes',
    templateUrl: './credit-notes.component.html',
    styleUrls: ['./credit-notes.component.css'],
    standalone: false
})
export class CreditNotesComponent implements OnInit {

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

          // {
          //   "id": 313,
          //   "assignmentCodeId": 1,
          //   "assignmentCode": "ELE",
          //   "agencyId": 1,
          //   "agencyName": "Twist ",
          //   "clientId": 42,
          //   "clientName": "Client Twist",
          //   "shiftType": "Bank Holiday",
          //   "dayOfWeek": "MONDAY",
          //   "startTime": "08:00",
          //   "endTime": "17:00",
          //   "clientRate": 20,
          //   "privateRate": 25,
          //   "umbrellaRate": 35,
          //   "payeRate": 5,
          //   "createdBy": "system",
          //   "directorate": "Chipinge",
          //   "location": "Buhera"
          // },
          // {
          //   "id": 314,
          //   "assignmentCodeId": 1,
          //   "assignmentCode": "ELE",
          //   "agencyId": 1,
          //   "agencyName": "Twist ",
          //   "clientId": 42,
          //   "clientName": "Client Twist",
          //   "shiftType": "Bank Holiday",
          //   "dayOfWeek": "TUESDAY",
          //   "startTime": "08:00",
          //   "endTime": "17:00",
          //   "clientRate": 20,
          //   "privateRate": 25,
          //   "umbrellaRate": 35,
          //   "payeRate": 5,
          //   "createdBy": "system",
          //   "directorate": "Chipinge",
          //   "location": "Buhera"
          // },
          // {
          //   "id": 315,
          //   "assignmentCodeId": 1,
          //   "assignmentCode": "ELE",
          //   "agencyId": 1,
          //   "agencyName": "Twist ",
          //   "clientId": 42,
          //   "clientName": "Client Twist",
          //   "shiftType": "Bank Holiday",
          //   "dayOfWeek": "WEDNESDAY",
          //   "startTime": "08:00",
          //   "endTime": "17:00",
          //   "clientRate": 20,
          //   "privateRate": 25,
          //   "umbrellaRate": 35,
          //   "payeRate": 5,
          //   "createdBy": "system",
          //   "directorate": "Chipinge",
          //   "location": "Buhera"
          // },
          // {
          //   "id": 316,
          //   "assignmentCodeId": 1,
          //   "assignmentCode": "ELE",
          //   "agencyId": 1,
          //   "agencyName": "Twist ",
          //   "clientId": 42,
          //   "clientName": "Client Twist",
          //   "shiftType": "Bank Holiday",
          //   "dayOfWeek": "THURSDAY",
          //   "startTime": "08:00",
          //   "endTime": "17:00",
          //   "clientRate": 20,
          //   "privateRate": 25,
          //   "umbrellaRate": 35,
          //   "payeRate": 5,
          //   "createdBy": "system",
          //   "directorate": "Chipinge",
          //   "location": "Buhera"
          // },
          // {
          //   "id": 317,
          //   "assignmentCodeId": 1,
          //   "assignmentCode": "ELE",
          //   "agencyId": 1,
          //   "agencyName": "Twist ",
          //   "clientId": 42,
          //   "clientName": "Client Twist",
          //   "shiftType": "Bank Holiday",
          //   "dayOfWeek": "FRIDAY",
          //   "startTime": "08:00",
          //   "endTime": "17:00",
          //   "clientRate": 20,
          //   "privateRate": 25,
          //   "umbrellaRate": 35,
          //   "payeRate": 5,
          //   "createdBy": "system",
          //   "directorate": "Chipinge",
          //   "location": "Buhera"
          // },
          // {
          //   "id": 318,
          //   "assignmentCodeId": 1,
          //   "assignmentCode": "ELE",
          //   "agencyId": 1,
          //   "agencyName": "Twist ",
          //   "clientId": 42,
          //   "clientName": "Client Twist",
          //   "shiftType": "Bank Holiday",
          //   "dayOfWeek": "SATURDAY",
          //   "startTime": "08:00",
          //   "endTime": "17:00",
          //   "clientRate": 20,
          //   "privateRate": 25,
          //   "umbrellaRate": 35,
          //   "payeRate": 5,
          //   "createdBy": "system",
          //   "directorate": "Chipinge",
          //   "location": "Buhera"
          // },
          // {
          //   "id": 319,
          //   "assignmentCodeId": 1,
          //   "assignmentCode": "ELE",
          //   "agencyId": 1,
          //   "agencyName": "Twist ",
          //   "clientId": 42,
          //   "clientName": "Client Twist",
          //   "shiftType": "Emergency",
          //   "dayOfWeek": "SATURDAY",
          //   "startTime": "17:00",
          //   "endTime": "08:00",
          //   "clientRate": 40,
          //   "privateRate": 50,
          //   "umbrellaRate": 60,
          //   "payeRate": 10,
          //   "createdBy": "system",
          //   "directorate": "Chipinge",
          //   "location": "Buhera"
          // },
          // {
          //   "id": 320,
          //   "assignmentCodeId": 1,
          //   "assignmentCode": "ELE",
          //   "agencyId": 1,
          //   "agencyName": "Twist ",
          //   "clientId": 42,
          //   "clientName": "Client Twist",
          //   "shiftType": "Emergency",
          //   "dayOfWeek": "FRIDAY",
          //   "startTime": "17:00",
          //   "endTime": "08:00",
          //   "clientRate": 40,
          //   "privateRate": 50,
          //   "umbrellaRate": 60,
          //   "payeRate": 10,
          //   "createdBy": "system",
          //   "directorate": "Chipinge",
          //   "location": "Buhera"
          // },
          // {
          //   "id": 321,
          //   "assignmentCodeId": 1,
          //   "assignmentCode": "ELE",
          //   "agencyId": 1,
          //   "agencyName": "Twist ",
          //   "clientId": 42,
          //   "clientName": "Client Twist",
          //   "shiftType": "Emergency",
          //   "dayOfWeek": "THURSDAY",
          //   "startTime": "17:00",
          //   "endTime": "08:00",
          //   "clientRate": 40,
          //   "privateRate": 50,
          //   "umbrellaRate": 60,
          //   "payeRate": 10,
          //   "createdBy": "system",
          //   "directorate": "Chipinge",
          //   "location": "Buhera"
          // },
          // {
          //   "id": 322,
          //   "assignmentCodeId": 1,
          //   "assignmentCode": "ELE",
          //   "agencyId": 1,
          //   "agencyName": "Twist ",
          //   "clientId": 42,
          //   "clientName": "Client Twist",
          //   "shiftType": "Emergency",
          //   "dayOfWeek": "WEDNESDAY",
          //   "startTime": "17:00",
          //   "endTime": "08:00",
          //   "clientRate": 40,
          //   "privateRate": 50,
          //   "umbrellaRate": 60,
          //   "payeRate": 10,
          //   "createdBy": "system",
          //   "directorate": "Chipinge",
          //   "location": "Buhera"
          // },
          // {
          //   "id": 323,
          //   "assignmentCodeId": 1,
          //   "assignmentCode": "ELE",
          //   "agencyId": 1,
          //   "agencyName": "Twist ",
          //   "clientId": 42,
          //   "clientName": "Client Twist",
          //   "shiftType": "Emergency",
          //   "dayOfWeek": "TUESDAY",
          //   "startTime": "17:00",
          //   "endTime": "08:00",
          //   "clientRate": 40,
          //   "privateRate": 50,
          //   "umbrellaRate": 60,
          //   "payeRate": 10,
          //   "createdBy": "system",
          //   "directorate": "Chipinge",
          //   "location": "Buhera"
          // },
          // {
          //   "id": 324,
          //   "assignmentCodeId": 1,
          //   "assignmentCode": "ELE",
          //   "agencyId": 1,
          //   "agencyName": "Twist ",
          //   "clientId": 42,
          //   "clientName": "Client Twist",
          //   "shiftType": "Emergency",
          //   "dayOfWeek": "MONDAY",
          //   "startTime": "17:00",
          //   "endTime": "08:00",
          //   "clientRate": 40,
          //   "privateRate": 50,
          //   "umbrellaRate": 60,
          //   "payeRate": 10,
          //   "createdBy": "system",
          //   "directorate": "Chipinge",
          //   "location": "Buhera"
          // },
          // {
          //   "id": 325,
          //   "assignmentCodeId": 1,
          //   "assignmentCode": "ELE",
          //   "agencyId": 1,
          //   "agencyName": "Twist ",
          //   "clientId": 42,
          //   "clientName": "Client Twist",
          //   "shiftType": "Emergency",
          //   "dayOfWeek": "SUNDAY",
          //   "startTime": "17:00",
          //   "endTime": "08:00",
          //   "clientRate": 40,
          //   "privateRate": 50,
          //   "umbrellaRate": 60,
          //   "payeRate": 10,
          //   "createdBy": "system",
          //   "directorate": "Chipinge",
          //   "location": "Buhera"
          // }
        ]; // delete this devip

        //this.clientInvoiceCreditNotes = data;  // uncomment this devip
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
