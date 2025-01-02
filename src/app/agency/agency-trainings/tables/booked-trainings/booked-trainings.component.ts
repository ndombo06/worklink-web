import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from './../../../../shared/services/auth.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TrainingService } from 'src/app/shared/services/training.service';
import { Component, Input, OnInit } from '@angular/core';
import { IfStmt } from '@angular/compiler';
import { StorageService } from 'src/app/shared/services/storage.service';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-booked-trainings',
    templateUrl: './booked-trainings.component.html',
    styleUrls: ['./booked-trainings.component.css'],
    standalone: false
})
export class BookedTrainingsComponent implements OnInit {

  @Input('agencyFilter') agencyFilter = '';
  @Input('trainingFilter') trainingFilter = '';
  @Input('startDateFilter') startDateFilter = '';
  @Input('endDateFilter') endDateFilter = '';
  @Input('directorateFilter') directorateFilter = '';


  trainings: any = [];
  trainingInfo: any;
  selectedTraining: number;

  userType: string;
  currency = environment.currency;

  page = 1;
  pageSize = 20;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  showNotes: boolean;
  agencyId: number;
  bookings: any;

  constructor(
    private trainingsService: TrainingService,
    private toast: ToastrService,
    private router: Router,
    private authService: AuthService,
    private modalService: NgbModal,
    private storageService: StorageService,
  ) {
    this.userType = authService.getUserType();
   }

  ngOnInit(): void {
    this.getTrainings();

    if(this.userType == 'admin'){
      this.showNotes = true;
    }
    this.agencyId = this.storageService.decrypt(localStorage.getItem('clientId'))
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
    this.trainingsService.getAgencyTrainingSessions( this.agencyId??1, 'BOOKED', this.page-1, this.pageSize,
    this.trainingFilter,this.startDateFilter,this.endDateFilter, false ).subscribe(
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


  getBookings(id){
    this.trainingsService.getTrainingBookings(id ).subscribe(
      data => {
        this.bookings = data;

      }
    );
  }

  viewDetails(ref, modal){

      this.getBookings(ref.id);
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
        this.modalService.dismissAll();
        this.getTrainings();
        this.toast.success('Training Cancelled Successfully');
      }
    );
  }


  approveBooking(id){
    this.trainingsService.approveBooking( id, true).subscribe(
      resp => {
        this.toast.success('Training accepted Successfully');
      }
    );
  }

  rejectBooking(id){
    this.trainingsService.approveBooking( id, false).subscribe(
      resp => {
        this.toast.success('Training rejected Successfully');
      }
    );
  }

  openModal(modal){
    this.modalService.open(modal, {centered: true});
  }

  openDeleteModal(ref,modal){
    this.trainingInfo = ref;
    this.modalService.open(modal, {centered: true});
  }

  openBigModal(modal){
    this.modalService.open(modal, {centered: true, size: 'lg'});
  }




}
