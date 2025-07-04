import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { ClientService } from 'src/app/shared/services/client.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import * as fileSaver from 'file-saver';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-client-bills',
    templateUrl: './client-bills.component.html',
    styleUrls: ['./client-bills.component.css'],
    standalone: false
})
export class ClientBillsComponent implements OnInit {

  debitNotes: any;
  clients: any;
  invoiceItems: any;
    currency = environment.currency;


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

  constructor(
    private router: Router,
    private toast: ToastrService,
    private agencyService: AgencyService,
    private clientService: ClientService,
    private modalService: NgbModal,
    private storageService: StorageService,
    public datePipe: DatePipe
  ) { }

  ngOnInit(): void {
    this.agencyId = this.storageService.decrypt(localStorage.getItem("agentId"))
    this.getInitialDebitNotes();
    this.getClients();
  }

  invoicePage(ref){
    this.router.navigate(['/agency/billing/invoicing/' + ref]);
  }

  debitNotesPage(){
    this.router.navigate(['/agency/billing/invoice-notes']);
  }

  handlePageChange(event) {

    if(event == 'next'){
      this.page += 1;
    }
    else if(event == 'prev' && this.page != 1){
      this.page -= 1;
    }

    this.getDebitNotes();
  }

  getDebitNotes(){
    this.agencyService.viewClientInvoices(this.selectedClient, this.page-1, this.pageSize ).subscribe(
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

        this.debitNotes = data.content;
        // console.log(this.debitNotes)
      },
      err => {





      }
    );
  }

  getInitialDebitNotes(){
    this.agencyService.getAgencyInvoices(this.agencyId, this.page-1, this.pageSize ).subscribe(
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

        this.debitNotes = data.content;
        // console.log(this.debitNotes)
      },
      err => {





      }
    );
  }

  getClients(){
     this.clientService.getPaginatedClients(0, 1000, null,null, null,this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
      data => {
        // console.table(data.content);

        this.clients = data.content;
      }
    );
  }

  handleClientSelected(ele){
    let ref = ele.target.value;

    if(ref){
      this.selectedClient = ref;

      this.getDebitNotes();
    }
  }

  // handlePageChange(event) {

  //   if(event == 'next'){
  //     this.page += 1;
  //   }
  //   else if(event == 'prev' && this.page != 1){
  //     this.page -= 1;
  //   }

  //   // this.getShifts();
  // }

  openModal(modal, ref){
    if(ref){
      this.debitNotes.forEach(r => {
        if(r.id == ref){
          this.invoiceItems = r.invoiceItemResult;

          for (let i = 0; i < this.invoiceItems.length; i++) {
            try {
              let startDate=new Date(this.invoiceItems[i].startDate  );
              let endDate=new Date(this.invoiceItems[i].endDate  );
              let startTime=new Date(this.invoiceItems[i].startTime  );
              let endTime=new Date(this.invoiceItems[i].endTime  );
              let start =this.datePipe.transform(startDate, 'dd/MM/yyyy');
              let end =this.datePipe.transform(endDate, 'dd/MM/yyyy');
              let startT =this.datePipe.transform(startTime, 'HH:mm');
              let endT =this.datePipe.transform(endTime, 'HH:mm');
              this.invoiceItems[i].startDate=start;
              this.invoiceItems[i].endDate=end;
              this.invoiceItems[i].startTime=startT;
              this.invoiceItems[i].endTime=endT;
            } catch (error) {
              // console.log(error);
            }

          }
          console.log(this.invoiceItems);


        }
      });
    }

    modal ? this.modalService.open(modal, {centered: true, size: 'lg'}) : false;
  }

  debitNote(ref,client){
    this.router.navigate(['/agency/billing/invoice/'+ ref]);
  }

  downloadInvoice(ref, typ){
    if(ref && typ){
      this.loading2 = true;
      this.agencyService.downloadInvoice(ref, typ)
        .subscribe(
          resp => {
            this.loading2 = false;
            fileSaver.saveAs(resp, 'Invoice for Reference ' + ref + '.' + typ.toLowerCase());
            // const url = window.URL.createObjectURL(resp);
            // window.open(url);
          },
          err => {
            console.log(err);
            this.toast.error('An Error Occured:  ' + err.status);
            this.loading2 = false;
          }
        )
    }
    else{
      this.toast.warning('No Reference Found');
    }

  }

  toggleRefEdit(id){
    if(this.refEdit==id){
      this.refEdit = null;
    }
    else{
      this.refEdit = id;
    }
  }

  // addRefNumber(invId){
  //   // console.table(form.value);
  //   if(this.paymentRefNo != ''){
  //     var formData: any = new FormData();
  //     formData.append('paymentRefNo', this.paymentRefNo);
  //     this.agencyService.addRefNumber(invId,this.paymentRefNo).subscribe(
  //       resp => {
  //         this.refEdit = null;
  //         this.paymentRefNo = '';
  //         this.ngOnInit();
  //         this.toast.success('Payment Ref Number Updated Successfully');
  //         this.loading2 = !this.loading2;
  //       },
  //       err => {
  //
  //         if(err.status == 0){
  //           this.toast.error('Network Connection Failure');
  //         }
  //         else if(err.error?.message){
  //           this.toast.error(err.error.message);
  //         }else if(err.status == 500){
  //           this.toast.error('Internal Server Error')
  //         }
  //         else{
  //           this.toast.error('Request Failed: ' + err.status);
  //         }
  //       }
  //     );
  //   }
  //   else{
  //     this.toast.warning('Missing Required Info.');
  //   }
  // }

  markAsPaid(ref){
    this.loading2 = !this.loading2;
    this.paymentRefNo = '';
    this.toggleRefEdit(ref);
  }

}
