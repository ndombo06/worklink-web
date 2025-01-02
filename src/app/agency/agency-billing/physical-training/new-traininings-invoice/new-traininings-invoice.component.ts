import { I } from '@angular/cdk/keycodes';
// import { noUndefined } from '@angular/compiler/src/util';
import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { AuthService } from 'src/app/shared/services/auth.service';
import { ClientService } from 'src/app/shared/services/client.service';
import { ShiftService } from 'src/app/shared/services/shift.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { Location } from '@angular/common';
import { TrainingService } from 'src/app/shared/services/training.service';
import { environment } from 'src/environments/environment';
declare var $: any;

@Component({
    selector: 'app-new-traininings-invoice',
    templateUrl: './new-traininings-invoice.component.html',
    styleUrls: ['./new-traininings-invoice.component.css'],
    standalone: false
})
export class NewTrainingsInvoice implements OnInit {


  shifts: any;
  selectedShifts: string[] = [];

  addForm: UntypedFormGroup;
  payDate:any;
  notes:any;
  email:any;
  currency = environment.currency;

  page = 1;
  pageSize = 50;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  agencies: any;
  trainings: any;
  selectedClient: number;

  directorateFilter="";
  startDateFilter="";
  endDateFilter="";
  userType: any;
  agencyId: any;
  trainingInfo: any;
  bookings: any;
  selectedTraining: any;
  trainingFilter = "";
  selectedBooking: any;



  constructor(
    private toast: ToastrService,
    private router: Router,
    private modalService: NgbModal,
    private trainingsService: TrainingService,
    private fb: UntypedFormBuilder,
    private clientService: ClientService,
    private trainingService: TrainingService,
    private agencyService: AgencyService,
    private storageService: StorageService,
    private authService: AuthService,
    private location: Location
  ) {

    this.userType = authService.getUserType();
    this.agencyId = this.storageService.decrypt(localStorage.getItem('agentId'));
   }

  ngOnInit(): void {
    this.getAgencies();
    // this.getTrainings();
  }

  getAgencies(){
    this.agencyService.getPaginatedAgencies(this.page - 1, this.pageSize, "").subscribe(
      data => {
        // console.table(data.content);

        this.agencies = data.content;
      },
      err => {




      }
    );
  }

  selectClient(ele){
    let ref = ele.target.value;

    ref ? this.selectedClient = ref : this.toast.warning('No Reference Found');

    this.getTrainings();
  }




  openModal(modal){
    if(this.selectedShifts.length == 0){
      this.toast.warning('Select shifts.');
      return false;
    }
    this.modalService.open(modal, {centered: true});
  }


  openAuthorizeModal(modal,id){
    this.modalService.dismissAll();
    this.selectedBooking = id;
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



  createNotes(){
    let data = {
      trainingSessionIds : this.selectedShifts,
      dueDate : this.payDate,
      notes : this.notes,
      email : this.email,
    };
    console.log(data);

    this.agencyService.createTrainerAgencyInvoices(this.selectedClient,  this.storageService.decrypt(localStorage.getItem('agentId')),  data).subscribe(
      resp => {
        console.table(resp);
        this.modalService.dismissAll();
        this.toast.success('Invoices Created Successfully');
        this.location.back();
      }
    );
  }


  closeModals(id) {
    this.modalService.dismissAll();
    this.router.navigate([`/agency/trainings/approve/${id}`]);
    }


  handlePageChange(event) {

    if(event == 'next'){
      this.page += 1;
    }
    else if(event == 'prev' && this.page != 1){
      this.page -= 1;
    }

    this.getTrainings();
  }

  getTrainings(){
    this.trainingsService.getForTrainerBilling( this.agencyId, this.selectedClient, this.page-1, this.pageSize,
    this.trainingFilter,this.startDateFilter,this.endDateFilter ).subscribe(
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

        this.trainings = data.content;
      }
    );
  }

  viewDetails(ref, modal){
    // this.getBookings(ref.id);
      this.trainingInfo = ref;
      this.openBigModal(modal);

  }

  editDetails(ref){
    this.router.navigate([`/client/trainings/edit/${ref}`]);
  }

  loadAgency(ref, modal){
    if(ref){
      this.selectedTraining = ref;

      this.openModal(modal);
    }
  }


  cancelTraining(){
    this.trainingsService.cancelTrainingSesssion( this.trainingInfo.id).subscribe(
      resp => {
        // console.table(resp);
        this.modalService.dismissAll();
        this.getTrainings();
        this.toast.success('Training Cancelled Successfully');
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



  approveBooking(id){
    this.trainingsService.approveBooking( id, true).subscribe(
      resp => {
        this.toast.success('Training approved Successfully');
        this.getTrainings();
        this.modalService.dismissAll();
      }
    );
  }

  rejectBooking(id){
    this.trainingsService.approveBooking( id, false).subscribe(
      resp => {
        this.toast.success('Training rejected Successfully');
        this.getTrainings();
        this.modalService.dismissAll();
      }
    );
  }


  openDeleteModal(ref,modal){
    this.trainingInfo = ref;
    this.modalService.open(modal, {centered: true});
  }

  openBigModal(modal){
    this.modalService.open(modal, {centered: true, size: 'lg'});
  }

  getBookings(id){
    this.trainingsService.getTrainingBookings(id ).subscribe(
      data => {
        this.bookings = data;

      }
    );
  }
}
