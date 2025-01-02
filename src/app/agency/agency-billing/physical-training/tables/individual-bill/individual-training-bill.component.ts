import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TrainingService } from 'src/app/shared/services/training.service';
import { Component, Input, OnInit } from '@angular/core';
import { IfStmt } from '@angular/compiler';
import { StorageService } from 'src/app/shared/services/storage.service';
import { AuthService } from 'src/app/shared/services/auth.service';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-individual-training-bill',
    templateUrl: './individual-training-bill.component.html',
    styleUrls: ['./individual-training-bill.component.css'],
    standalone: false
})
export class IndividualTrainingBillComponent implements OnInit {

  @Input('agencyFilter') agencyFilter = '';
  @Input('trainingFilter') trainingFilter = '';
  @Input('startDateFilter') startDateFilter = '';
  @Input('endDateFilter') endDateFilter = '';
  @Input('directorateFilter') directorateFilter = '';


  trainings: any = [];
  trainingInfo: any;
  selectedTraining: number;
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
  bookings: any;
  invoices: any;

  constructor(
    private trainingsService: TrainingService,
    private toast: ToastrService,
    private router: Router,
    private authService: AuthService,
    private trainingService: TrainingService,
    private agencyService: AgencyService,
    private modalService: NgbModal,
    private storageService: StorageService,
  ) {
    this.userType = authService.getUserType();
    this.agencyId = this.storageService.decrypt(localStorage.getItem('agentId'))
   }

  ngOnInit(): void {
    this.getInvoices();
    this.getTrainings();

    if(this.userType == 'admin'){
      this.showNotes = true;
    }
  }

  getTrainings(){
    this.trainingService.getPaginatedTraining(0,1000).subscribe(
      data => {
        this.trainings = data.content;
      }
    );
  }

  handlePageChange(event) {

    if(event == 'next'){
      this.page += 1;
    }
    else if(event == 'prev' && this.page != 1){
      this.page -= 1;
    }

    this.getInvoices();
  }

  getInvoices(){
    this.trainingsService.getPaginatedTrainingInvoices( this.agencyId,false,   this.page-1, this.pageSize, this.trainingFilter, this.startDateFilter, this.endDateFilter )
    .subscribe(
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

        this.invoices = data.content;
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
        // console.table(resp);
        this.modalService.dismissAll();
        this.getInvoices();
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

  getBookings(id){
    this.trainingsService.getTrainingBookings(id ).subscribe(
      data => {
        this.bookings = data;

      }
    );
  }


  deleteInvoice(id: any) {
    this.agencyService.deleteInvoices(id).subscribe(
      data => {
        console.log(data);
        this.toast.info('Invoice deleted');
        this.ngOnInit();
      }
    );
  }

}
