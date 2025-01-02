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
    selector: 'app-agency-training-bill',
    templateUrl: './agency-training-bill.component.html',
    styleUrls: ['./agency-training-bill.component.css'],
    standalone: false
})
export class AgencyTrainingBillComponent implements OnInit {

  @Input('agencyFilter') agencyFilter: number;
  @Input('trainingFilter') trainingFilter :string;
  @Input('startDateFilter') startDateFilter :string;
  @Input('endDateFilter') endDateFilter :string;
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
  agencies: any;

  constructor(
    private trainingsService: TrainingService,
    private toast: ToastrService,
    private router: Router,
    private authService: AuthService,
    private modalService: NgbModal,
    private agencyService: AgencyService,
    private storageService: StorageService,
  ) {
    this.userType = authService.getUserType();
    this.agencyId = this.storageService.decrypt(localStorage.getItem('agentId'))
   }

  ngOnInit(): void {
    this.getInvoices();
    this.getAgencies();

    if(this.userType == 'admin'){
      this.showNotes = true;
    }

  }

  getAgencies(){
    this.agencyService.getPaginatedAgencies(0, 1000, "").subscribe(
      data => {
        // console.table(data.content);

        this.agencies = data.content;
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
    this.trainingsService.getPaginatedAgencyTrainingInvoices( this.agencyId,   this.page-1, this.pageSize, this.agencyFilter, this.startDateFilter, this.endDateFilter, true )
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
        this.getInvoices();
        this.toast.success('Training Cancelled Successfully');
      }
    );
  }


  approveBooking(id){
    this.trainingsService.approveBooking(  id, true).subscribe(
      resp => {
        this.toast.success('Training approved Successfully');
      }
    );
  }

  rejectBooking(id){
    this.trainingsService.approveBooking( id, false).subscribe(
      resp => {
        this.toast.success('Training approved Successfully');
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
