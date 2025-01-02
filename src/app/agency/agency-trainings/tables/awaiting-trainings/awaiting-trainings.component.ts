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
    selector: 'app-awaiting-trainings',
    templateUrl: './awaiting-trainings.component.html',
    styleUrls: ['./awaiting-trainings.component.css'],
    standalone: false
})
export class AwaitingTrainingsComponent implements OnInit {

  @Input('agencyFilter') agencyFilter = '';
  @Input('trainingFilter') trainingFilter = '';
  @Input('startDateFilter') startDateFilter = '';
  @Input('endDateFilter') endDateFilter = '';
  @Input('directorateFilter') directorateFilter = '';


  trainings: any = [];
  trainingInfo: any;
  selectedTraining;
  currency = environment.currency;

  userType: string;

  page = 1;
  pageSize = 20;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  showNotes: boolean;
  agencyId: number;
  clientId: any;
  managedtrainings: any;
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

    this.activateRoute.params.subscribe((params) => {
      this.trainingsManager = params["manager"]??"self";
      console.log(this.trainingsManager);
    });

    this.getTrainings();
    this.getManagingTrainings();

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

    this.getTrainings();
    this.getManagingTrainings();
  }

  getTrainings(){
    this.trainingsService.getAgencyTrainingBookings(
      this.storageService.decrypt(localStorage.getItem('agentId')),
       'WAITING_AUTHORIZATION', this.page-1, this.pageSize,
    this.trainingFilter,this.startDateFilter,this.endDateFilter ).subscribe(
      data => {
        // console.log(data);

        this.totalItems = data.totalElements;
        this.first = data.first;
        this.last = data.last;

        if(this.page * this.pageSize > data.totalElements){
          this.showin = data.totalElements;
        }
        else{
          this.showin = this.page * this.pageSize;
        }


        this.trainings =  data.content;
        console.log(this.trainings);
      }
    );
  }

  getManagingTrainings(){
    this.trainingsService.getTrainerTrainingBookings(
      this.storageService.decrypt(localStorage.getItem('agentId'))
      , 'WAITING_AUTHORIZATION', this.page-1, this.pageSize,
    this.trainingFilter,this.startDateFilter,this.endDateFilter ).subscribe(
      data => {
        // console.log(data);

        this.totalItems = data.totalElements;
        this.first = data.first;
        this.last = data.last;

        if(this.page * this.pageSize > data.totalElements){
          this.showin = data.totalElements;
        }
        else{
          this.showin = this.page * this.pageSize;
        }

        this.managedtrainings =   data.content;
      }
    );
  }


  viewDetails(ref, modal){
    if(ref){
      this.trainingInfo = ref;
      this.openBigModal(modal);
    }

    // console.table(this.trainingInfo);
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
    this.trainingsService.cancelTrainingSesssion(  this.trainingInfo.id).subscribe(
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
  newPage(id){
    this.router.navigate([`/agency/trainings/approve/${id}`]);
  }


  authorizeTraining(clientId){
    if(this.userType=="client"){
      this.clientId =this.storageService.decrypt(localStorage.getItem('clientId'));
    }
    if(this.userType=="agency"){
      this.clientId = clientId;
    }

    // if(this.selectedTraining){
    //   this.trainingsService.authorizeTraining(this.selectedTraining.id,this.clientId ).subscribe(
    //     resp => {
    //       // console.table(resp);
    //       this.modalService.dismissAll();
    //       this.getTrainings();
    //       this.toast.success('Training Authorized Successfully');
    //     },
    //     err => {

    //       if(err.status == 0){
    //         this.toast.error('Network Connection Failure');
    //       }
    //       else if(err.error?.message){
    //         this.toast.error(err.error.message);
    //       }else if(err.status == 500){
    //         this.toast.error('Internal Server Error')
    //       }

    //     }
    //   );
    // }
    // else{
    //   this.toast.warning('Missing Required Info');
    // }
  }
}
