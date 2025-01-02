import { formatDate } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { empty } from 'rxjs';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { OthersService } from 'src/app/shared/services/others.service';
import { ShiftService } from 'src/app/shared/services/shift.service';
import { environment } from 'src/environments/environment';
declare var $: any;

@Component({
    selector: 'app-debit-notes',
    templateUrl: './debit-notes.component.html',
    styleUrls: ['./debit-notes.component.css'],
    standalone: false
})
export class DebitNotesComponent implements OnInit {

  shifts: any;
  selectedShifts= [];

  addForm: UntypedFormGroup;

  page = 1;
  pageSize = 100;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  agencies: any;
  selectedAgent: number;
  chargeRates: any;
  startDate = null;
  endDate = null;
  groupedShifts: any;
  appName = environment.appName;
  currency = environment.currency;

  constructor(
    private shiftsService: ShiftService,
    private toast: ToastrService,
    private router: Router,
    private modalService: NgbModal,
    private agencyService: AgencyService,
    private otherService: OthersService,
    private fb: UntypedFormBuilder
  ) { }

  ngOnInit(): void {
    // this.getShifts();
    this.getAgencies();
    this.getChargeRates();

    this.addForm = this.fb.group({
      agencyId: 0,
      dueDate: "",
      id: 0,
      notes: "",
      shiftIds: [
        0
      ]
    });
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

  dateFilterChanged(){
    var date = new Date();

    if(!this.endDate){this.endDate = formatDate(date, 'yyyy-MM-dd', 'en-US'); };
    if(!this.startDate){this.startDate = formatDate(date.setFullYear(date.getFullYear() - 1), 'yyyy-MM-dd', 'en-US')};

    console.log("Date called");
    if(this.selectedAgent == null){
      this.toast.info('Select agency')
    }
    else{
      console.log("Getting shifts");

      this.getShifts();
    }

  }


  getAgencies(){
    this.agencyService.getPaginatedAgencies(0, 1000).subscribe(
      data => {
        this.agencies = data.content;
      }
    );
  }


  forceGenerateBills(){
    if(this.selectedAgent==null){
      return this.toast.warning("Select an agency");
    }
    this.agencyService.forceGenerate(this.selectedAgent).subscribe(
      data => {
        this.toast.info("Done")
      }
    );
  }

  getShifts(){
    this.shifts = [];
    this.agencyService.getPaginatedAdminAgencyShiftsByStatus(this.page - 1, this.pageSize, this.selectedAgent, this.startDate, this.endDate).subscribe(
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

        let shiftGroups = [
        ];



        data.content.forEach(e => {


          var d = e.breakTime.replace('hr', '');
          d = d.replace('mins', '');
          const breakArray = d.split(" ");
          const breaktime = Number(breakArray[0]) + (Number(breakArray[1])/60)

          const myArray = e.shiftDate.split("/");
          // console.log(breakArray);

          let latest_datetime =myArray[2] + "-" +myArray[1] +"-"+myArray[0] + " " +e.shiftStartTime;



          const myArray1 = e.shiftEndDate.split("/");

          let end_datetime = myArray1[2] + "-" +myArray1[1] +"-"+myArray1[0]+ " " +e.shiftEndTime ;


          const date1 = new Date(latest_datetime);
          const date2 = new Date(end_datetime);


          // console.log(date1);
          // console.log(date2);

          if(breaktime>=0){
            const msBetweenDates = Number(date2.getTime())/3600000 - Number(date1.getTime())/3600000 - breaktime;
            e.unit = msBetweenDates?.toFixed(2) ;
          }
          else{
            const msBetweenDates = Number(date2.getTime())/3600000 - Number(date1.getTime())/3600000 ;
            e.unit = msBetweenDates?.toFixed(2);
          }








          console.log(this.chargeRates);
          /// Update the shiftGroup with data
          console.log(e.shiftType, e.assignmentCode);
          let rate = this.chargeRates.find(i => i.shiftType.name == e.shiftType && i.assignmentCode.code ==e.assignmentCode);
          console.log(rate);

          let row = shiftGroups.find(i => i.shiftType == e.shiftType && i.assignmentCode ==e.assignmentCode && i.clientId == e.clientId );
          if(row == null){
            shiftGroups.push({ id: e.id, shiftCount: 1, shiftType: e.shiftType,
              assignmentCode:e.assignmentCode, clientId: e.clientId,
              clientName: e.client, hrs:e.unit, rate: rate?.chargeRate,shiftIds: [e.id], shifts: [e] });
          }else{
            row.shiftCount+=1;
            row.shiftIds.push(e.id);
            row.shifts.push(e);
            row.hrs = Number(e.unit) + Number(row.hrs);

          }

        });





        this.shifts = shiftGroups;


      }
    );
  }

  openModal(modal,shifts){

    console.log(shifts);
    this.groupedShifts = shifts.shifts;

    this.modalService.open(modal, {centered: true});
  }

  openModal2(modal){

    console.log(this.selectedShifts);
    if(this.selectedShifts.length == 0){
      this.toast.warning('Select shifts.');
      return false;
    }

    this.modalService.open(modal, {centered: true});
  }

  handleSelected(ele){
    let ref = ele.target.value;
    // console.log(ele, ref);


    if(ref){
      this.selectedAgent = ref;
      this.getShifts();
    }
  }

  selectShift(ref){
    let check = $('#shift-' + ref.id).is(':checked');

    if(check){
      this.selectedShifts.push(ref.id);
    }
    else{
      this.selectedShifts.splice(this.selectedShifts.indexOf(ref.id), 1);
    }

    console.log(this.selectedShifts);

    console.log(ref);

  }

  createNote(form: UntypedFormGroup){

    var billShifts = [];
    this.selectedShifts.forEach(e => {
      billShifts = billShifts.concat(this.shifts.find(i => i.id == e ).shiftIds);
    });

    let data = {
      shiftIds : billShifts,
      dueDate : form.value.dueDate,
      notes : form.value.notes,
    };
    console.log(data);

    console.log(form.value);
    if(form.valid){
      this.agencyService.createAgencyInvoices(0, data, this.selectedAgent).subscribe(
        resp => {
          // console.table(resp);
          this.modalService.dismissAll();
          this.addForm.reset();
          this.toast.success('Debit Note Created Successfully');
          this.router.navigate(['/admin/billing/agency']);
        }
      );
    }
    else{
      this.toast.warning('Missing Required Info');
    }

  }

  getChargeRates(){
    this.otherService.getPaginatedChargeRate(0, 1000).subscribe(
      data => {
        // console.table(data);

        this.chargeRates = data.content;
      }
    );
  }

}
