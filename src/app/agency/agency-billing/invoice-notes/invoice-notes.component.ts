import { I } from '@angular/cdk/keycodes';
// import { noUndefined } from '@angular/compiler/src/util';
import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { ClientService } from 'src/app/shared/services/client.service';
import { ShiftService } from 'src/app/shared/services/shift.service';
import { StorageService } from 'src/app/shared/services/storage.service';
declare var $: any;

@Component({
    selector: 'app-invoice-notes',
    templateUrl: './invoice-notes.component.html',
    styleUrls: ['./invoice-notes.component.css'],
    standalone: false
})
export class InvoiceNotesComponent implements OnInit {

  shifts: any;
  selectedShifts: string[] = [];

  addForm: UntypedFormGroup;
  payDate:any;
  notes:any;
  email:any;

  page = 1;
  pageSize = 50;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  clients: any;
  directorates: any;
  selectedClient: number;

  directorateFilter="";
  startDateFilter:any;
  endDateFilter:any;


  constructor(
    private toast: ToastrService,
    private router: Router,
    private modalService: NgbModal,
    private fb: UntypedFormBuilder,
    private clientService: ClientService,
    private shiftService: ShiftService,
    private agencyService: AgencyService,
    private storageService: StorageService
  ) { }

  ngOnInit(): void {
    this.getClients();
  }

  getClients(){
    this.agencyService.getPaginatedAgencyClients(this.page - 1, this.pageSize, this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
      data => {
        // console.table(data.content);

        this.clients = data.content;
      },
      err => {




      }
    );
  }

  selectClient(ele){
    let ref = ele.target.value;

    ref ? this.selectedClient = ref : this.toast.warning('No Reference Found');

    this.getShifts(false);
  }


  getShifts(loadMore){
    // let ref = ele.target.value;

    if(this.selectedClient){
      // console.log(ref);

      this.shiftService.getPaginatedClientShiftsByStatus(this.page - 1, this.pageSize, 'AUTHORIZED', this.selectedClient).subscribe(
        data => {
          console.table(data.content);
          this.totalItems = data.totalElements;
          this.first = data.first;
          this.last = data.last;

          if(this.page * this.pageSize > data.totalElements){
            this.showin = data.totalElements;
          }
          else{
            this.showin = this.page * this.pageSize;
          }


          if(this.shifts!=undefined){
            if(loadMore){
              this.shifts= [...this.shifts, ...data.content];
            }else{
              this.shifts = data.content;
            }
          }else{
            this.shifts = data.content;
          }


          console.log(this.shifts);

          let len = this.shifts.length;

          for(let i = 0; i<len; i++){

            var d = this.shifts[i].breakTime.replace('hr', '');
            d = d.replace('mins', '');
            const breakArray = d.split(" ");
            const breaktime = Number(breakArray[0]) + (Number(breakArray[1])/60)

            const myArray = this.shifts[i].shiftDate.split("/");
            // console.log(breakArray);

            let latest_datetime =myArray[2] + "-" +myArray[1] +"-"+myArray[0] + " " +this.shifts[i].shiftStartTime;



            const myArray1 = this.shifts[i].shiftEndDate.split("/");

            let end_datetime = myArray1[2] + "-" +myArray1[1] +"-"+myArray1[0]+ " " +this.shifts[i].shiftEndTime ;


            const date1 = new Date(latest_datetime);
            const date2 = new Date(end_datetime);


            console.log(date1);
            console.log(date2);

            if(breaktime>=0){
              const msBetweenDates = Number(date2.getTime())/3600000 - Number(date1.getTime())/3600000 - breaktime;
              this.shifts[i].unit = msBetweenDates?.toFixed(2) ;
            }
            else{
              const msBetweenDates = Number(date2.getTime())/3600000 - Number(date1.getTime())/3600000 ;
              this.shifts[i].unit = msBetweenDates?.toFixed(2);
            }

            // console.log(msBetweenDates/3600000);


          }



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
  }

  openModal(modal){
    if(this.selectedShifts.length == 0){
      this.toast.warning('Select shifts.');
      return false;
    }

    // console.log(this.selectedShifts);


    this.modalService.open(modal, {centered: true});
  }

  selectShift(ref){
    let check = $('#shift-' + ref).is(':checked');

    if(check){
      this.selectedShifts.includes(ref) ? '' : this.selectedShifts.push(ref);
    }
    else{
      this.selectedShifts.splice(this.selectedShifts.indexOf(ref), 1);
    }

  }

  clearTicks(){
    this.shifts?.forEach(s => {
      this.selectedShifts.splice(this.selectedShifts.indexOf(s.id), 1);

      const checkbox = document.getElementById(
        'shift-' + s.id,
      ) as HTMLInputElement | null;

      if(checkbox!=null){
        checkbox.checked = false;
      }
    });
  }

  selectAll(){
    let check = $('#allShifts').is(':checked');


    if(check){
      this.shifts.forEach(s => {
        this.selectedShifts.includes(s.id) ? '' : this.selectedShifts.push(s.id);

        const checkbox = document.getElementById(
          'shift-' + s.id,
        ) as HTMLInputElement | null;

        if(checkbox!=null){
          checkbox.checked = true;
        }

      });
    }
    else{
      this.shifts.forEach(s => {
        this.selectedShifts.splice(this.selectedShifts.indexOf(s.id), 1);

        const checkbox = document.getElementById(
          'shift-' + s.id,
        ) as HTMLInputElement | null;

        if(checkbox!=null){
          checkbox.checked = false;
        }
      });
    }
    console.log(this.selectedShifts)




  }

  handlePageChange(event) {

    if(event == 'next'){
      this.page += 1;
    }
    else if(event == 'prev' && this.page != 1){
      this.page -= 1;
    }

    this.getShifts(true);
  }

  getClientDirectorates(ele){
    let ref = ele.target.value;

    if(ref){
      // console.log(ref);

      this.shiftService.getPaginatedClientDirectorates(0, 100, ref).subscribe(
        data => {
          // console.table(data.content);

          this.directorates = data.content;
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
  }

  createNotes(){
    let data = {
      shiftIds : this.selectedShifts,
      dueDate : this.payDate,
      notes : this.notes,
      email : this.email,
    };
    console.log(data);

    this.agencyService.createClientInvoices(this.selectedClient, data, this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
      resp => {
        console.table(resp);
        this.modalService.dismissAll();
        this.toast.success('Invoices Created Successfully');
        this.router.navigate(['/agency/billing/client-billing']);
      },
      err => {




      }
    );
  }

}
