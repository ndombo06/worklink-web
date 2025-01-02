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
    selector: 'app-new-trainings',
    templateUrl: '../closed-trainings/closed-trainings.component.html',
    styleUrls: ['../closed-trainings/closed-trainings.component.css'],
    standalone: false
})
export class NewTrainingsComponent implements OnInit {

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
   }


   ngOnInit(): void {
    this.getTrainingSessions();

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

      this.trainingsService.getTrainingSessions( 'NEW', this.page-1, this.pageSize,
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

  viewDetails(ref, modal){
    this.getBookings(ref.id);
      this.trainingInfo = ref;
      this.openBigModal(modal);

  }


  loadAgency(ref, modal){
    if(ref){
      this.selectedTraining = ref;

      this.openModal(modal);
    }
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
