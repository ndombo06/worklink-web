import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { ClientService } from 'src/app/shared/services/client.service';
import { ShiftService } from 'src/app/shared/services/shift.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { environment } from 'src/environments/environment';
declare var $: any;

@Component({
    selector: 'app-new-payslips',
    templateUrl: './new-payslips.component.html',
    styleUrls: ['./new-payslips.component.css'],
    standalone: false
})
export class NewPayslipsComponent implements OnInit {


  shifts: any;
  selectedShifts: string[] = [];

  addForm: UntypedFormGroup;
  currency = environment.currency;

  page = 1;
  pageSize = 1000;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  clients: any;
  directorates: any;
  selectedWorker: number;

  directorateFilter:any = "";
  startDateFilter:any;
  endDateFilter:any;
payDate: any;
  agencyId: any;
  claims = [];
  initSelectedShifts = [];


  constructor(
    private toast: ToastrService,
    private router: Router,
    private modalService: NgbModal,
    private fb: UntypedFormBuilder,
    private clientService: ClientService,
    private shiftService: ShiftService,
    private agencyService: AgencyService,
    private storageService: StorageService
  ) {
    this.agencyId =this.storageService.decrypt(localStorage.getItem('agentId'));

   }

  ngOnInit(): void {
    this.getWorkers();
    this.getClientDirectorates();
  }

  getWorkers(){
    this.agencyService.getPaginatedAgencyWorkersPending(this.page - 1, this.pageSize, this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
      data => {
        this.clients = data.content;
      }
    );
  }

  acceptClaim(id){
    console.log(id);
    var data = {
      "status": "APPROVED",
      "id": id
    };
    this.shiftService.acceptClaim(data).subscribe(
      data => {
        this.getShiftClaims();
        this.toast.success("Claim accepted");
      }
    );
  }

  rejectClaim(id){
    console.log(id);
    var data = {
      "status": "REJECTED",
      "id": id
    };
    this.shiftService.rejectClaim(data).subscribe(
      data => {
        this.selectedShifts.splice(this.selectedShifts.indexOf(id), 1);
        this.getShifts();

        this.toast.success("Claim rejected");
        this.getShiftClaims();
      }
    );
  }

  getShiftClaims(claimModal?){
    if(this.initSelectedShifts.length == 0){
      this.toast.warning('Select shifts for processing');
      this.modalService.dismissAll();
      return false;
    }
    console.log(this.initSelectedShifts.length);
    if((this.initSelectedShifts!=null)||(this.initSelectedShifts.length=0)){
      this.shiftService.getShiftsClaims(this.initSelectedShifts).subscribe(
      data => {
        this.claims = data;
        console.log(this.claims);



        if(claimModal!=null){
          this.modalService.dismissAll();
          this.modalService.open(claimModal, {centered: true});
        }
      }
    );
  }else{
      this.toast.info("Please select shifts");
    }
  }

  selectClient(ele){
    let ref = ele.target.value;

    ref ? this.selectedWorker = ref : this.selectedWorker = 0;

    this.getShifts();
  }


  getShifts(){
    console.log(this.selectedWorker);

    if(this.selectedWorker && this.selectedWorker != 0){
      // console.log(ref);

      this.shiftService.getPaginatedShiftsByWorkerIdAndStatus( this.selectedWorker, this.agencyId, this.page - 1, this.pageSize ).subscribe(
        data => {
          // console.table(data);
          this.totalItems = data.totalElements;
          this.first = data.first;
          this.last = data.last;

          if(this.page * this.pageSize > data.totalElements){
            this.showin = data.totalElements;
          }
          else{
            this.showin = this.page * this.pageSize;
          }

          this.shifts = data;
          // console.log(this.shifts);

          let len = this.shifts.length;

          for(let i = 0; i<len; i++){
            let breaktime =0;

            if(this.shifts[i].breakTime!=null){
              var d = this.shifts[i].breakTime?.replace('hr', '');
              d = d?.replace('mins', '');
              const breakArray = d?.split(" ");
              breaktime = Number(breakArray[0]) + (Number(breakArray[1])/60)
            }


            const myArray = this.shifts[i].shiftDate?.split("/");
            // console.log(breakArray);

            let latest_datetime =myArray[2] + "-" +myArray[1] +"-"+myArray[0] + " " +this.shifts[i].shiftStartTime;



            const myArray1 = this.shifts[i].shiftEndDate?.split("/");

            let end_datetime = myArray1[2] + "-" +myArray1[1] +"-"+myArray1[0]+ " " +this.shifts[i].shiftEndTime ;


            const date1 = new Date(latest_datetime);
            const date2 = new Date(end_datetime);


            // console.log(breaktime);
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

    // else{
    //   // console.log(ref);


    //   this.shiftService.getAgencyReleasedShifts(this.storageService.decrypt(localStorage.getItem('agentId')), this.page - 1 , this.pageSize).subscribe(
    //     data => {
    //       // console.table(data);
    //       this.totalItems = data.totalElements;
    //       this.first = data.first;
    //       this.last = data.last;

    //       if(this.page * this.pageSize > data.totalElements){
    //         this.showin = data.totalElements;
    //       }
    //       else{
    //         this.showin = this.page * this.pageSize;
    //       }

    //       this.shifts = data.content;
    //       // console.log(this.shifts);

    //       let len = this.shifts.length;

    //       for(let i = 0; i<len; i++){

    //         var d = this.shifts[i].breakTime.replace('hr', '');
    //         d = d.replace('mins', '');
    //         const breakArray = d.split(" ");
    //         const breaktime = Number(breakArray[0]) + (Number(breakArray[1])/60)

    //         const myArray = this.shifts[i].shiftDate.split("/");
    //         // console.log(breakArray);

    //         let latest_datetime =myArray[2] + "-" +myArray[1] +"-"+myArray[0] + " " +this.shifts[i].shiftStartTime;



    //         const myArray1 = this.shifts[i].shiftEndDate?.split("/");

    //         let end_datetime = myArray1[2] + "-" +myArray1[1] +"-"+myArray1[0]+ " " +this.shifts[i].shiftEndTime ;


    //         const date1 = new Date(latest_datetime);
    //         const date2 = new Date(end_datetime);


    //         // console.log(breaktime);
    //         if(breaktime>=0){
    //           const msBetweenDates = Number(date2.getTime())/3600000 - Number(date1.getTime())/3600000 - breaktime;
    //           this.shifts[i].unit = msBetweenDates?.toFixed(2) ;
    //         }
    //         else{
    //           const msBetweenDates = Number(date2.getTime())/3600000 - Number(date1.getTime())/3600000 ;
    //           this.shifts[i].unit = msBetweenDates?.toFixed(2);
    //         }

    //         // console.log(msBetweenDates/3600000);


    //       }



    //     },
    //     err => {
    //
    //       if(err.status == 0){
    //         this.toast.error('Network Connection Failure');
    //       }
    //        else if(err.error?.message){
    //         this.toast.error(err.error.message);
    //       }else if(err.status == 500){
    //         this.toast.error('Internal Server Error')
    //       }
    //       else{
    //         this.toast.error('Request Failed: ' + err.status);
    //       }
    //     }
    //   );
    // }
  }

  openModal(modal, claimModal){
    if(this.selectedShifts.length == 0){
      this.toast.warning('Select shifts.');
      return false;
    }
    console.log(this.selectedShifts);

    this.initSelectedShifts = this.initSelectedShifts.concat(this.selectedShifts);
    console.log(this.initSelectedShifts);

    this.getShiftClaims(claimModal);

  }

  openModalPayAdvices(modal, claimModal){

    var valid = true;
    this.claims.forEach(c => {
      if((c.status!='APPROVED'&&c.status!='REJECTED')&&valid==true){
        this.toast.warning('Please approve or reject pending claims');
        valid = false;
      }
    });
    console.log(this.claims);

    if(valid==true){
      this.modalService.dismissAll();
      this.modalService.open(claimModal, {centered: true});
    }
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

  selectAll(){
    let check = $('#allShifts').is(':checked');


    if(check){
      this.shifts.forEach(s => {
        this.selectedShifts.includes(s.id) ? '' : this.selectedShifts.push(s.id);

        const checkbox = document.getElementById(
          'shift-' + s.id,
        ) as HTMLInputElement | null;

        checkbox.checked = true;

      });
    }
    else{
      this.shifts.forEach(s => {
        this.selectedShifts.splice(this.selectedShifts.indexOf(s.id), 1);

        const checkbox = document.getElementById(
          'shift-' + s.id,
        ) as HTMLInputElement | null;

        checkbox.checked = false;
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

    this.getShifts();
  }

  getClientDirectorates(){
    // let ref = ele.target.value;

    // if(ref){
      // console.log(ref);

      this.shiftService.getPaginatedAgencyShiftDirectorates(this.storageService.decrypt(localStorage.getItem('agentId')),0, 100).subscribe(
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
    // }
  }

  createNotes(){
    let data = {
      shiftIds : this.selectedShifts
    };
    if(!this.payDate){
      this.toast.error('Please enter pay date');
    }else{
      this.agencyService.createWorkerPayAdvices(this.selectedWorker, data, this.payDate,this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
        resp => {
          console.table(resp);
          this.modalService.dismissAll();
          this.toast.success('Pay Advice Created Successfully');
          this.router.navigate(['agency/payslips']);
        }
      );
    }
  }

}

