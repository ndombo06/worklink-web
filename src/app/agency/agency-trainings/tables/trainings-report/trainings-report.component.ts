import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from './../../../../shared/services/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TrainingService } from 'src/app/shared/services/training.service';
import { Component, Input, OnInit } from '@angular/core';
import { IfStmt } from '@angular/compiler';
import { StorageService } from 'src/app/shared/services/storage.service';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-training-reports',
    templateUrl: './trainings-report.component.html',
    styleUrls: ['./trainings-report.component.css'],
    standalone: false
})
export class TraininsgReportComponent implements OnInit {

  @Input('agencyFilter') agencyFilter = '';
  @Input('trainingFilter') trainingFilter = '';
  @Input('startDateFilter') startDateFilter = '';
  @Input('endDateFilter') endDateFilter = '';
  @Input('directorateFilter') directorateFilter = '';


  trainings: any = [];
    currency = environment.currency;

  trainingInfo: any;
  selectedTraining: number;

  userType: string;

  page = 1;
  pageSize = 20;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  showNotes: boolean;
  agencyId: number;
  bookings: any;
  trainingsManager: any;

  constructor(
    private trainingsService: TrainingService,
    private toast: ToastrService,
    private router: Router,
    private authService: AuthService,
    private activateRoute: ActivatedRoute,
    private modalService: NgbModal,
    private storageService: StorageService,
  ) {
    this.userType = authService.getUserType();
    this.agencyId = this.storageService.decrypt(localStorage.getItem('agentId'));
   }

  ngOnInit(): void {

    this.activateRoute.params.subscribe((params) => {
      this.trainingsManager = params["manager"]??"self";
       this.getTrainingSessions();
    });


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

    this.getTrainingSessions();
  }

  getTrainingSessions(){
    if(this.trainingsManager=="self"){
    this.trainingsService.getTrainerTrainingSessions( this.agencyId, 'CLOSED', this.page-1, this.pageSize,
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
    );}
    else{
      this.trainingsService.getAgencyTrainingSessions( this.agencyId, 'NEW', this.page-1, this.pageSize,
      this.trainingFilter,this.startDateFilter,this.endDateFilter, true ).subscribe(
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
      );}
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
        // console.table(resp);
        this.modalService.dismissAll();
        this.getTrainingSessions();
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
        this.getBookings(this.trainingInfo.id);
      }
    );
  }

  rejectBooking(id){
    this.trainingsService.approveBooking( id, false).subscribe(
      resp => {
        this.toast.success('Training rejected Successfully');
        this.getBookings(this.trainingInfo.id);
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

  getBookings(id){
    this.trainingsService.getTrainingBookings(id ).subscribe(
      data => {
        this.bookings = data;

      }
    );
  }


  closeModals(id) {
    this.modalService.dismissAll();
    this.router.navigate([`/agency/trainings/approve/${id}`]);
    }

}
