
import { ToastrService } from 'ngx-toastr';
import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/shared/services/auth.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ClientService } from 'src/app/shared/services/client.service';
import { AgencyService } from 'src/app/shared/services/agency.service';

@Component({
    selector: 'app-training-invoice-list',
    templateUrl: './training-invoice-list.component.html',
    styleUrls: ['./training-invoice-list.component.css'],
    standalone: false
})
export class TrainingInvoiceListComponent implements OnInit {

  agencyFilter  : string= "";
  trainingFilter  : string= "";
  startDateFilter: string= "";
  endDateFilter: string= "";
  directorateFilter: string= "";

  selectedTab: string = 'individual';
  clients: any;

  page: number =1;
  pageSize = 25;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  userType: string;
  trainingsManager: any;

  constructor(
    private toast : ToastrService,
    private clientService : ClientService,
    private agencyService : AgencyService,
    private router: Router,
    private authService: AuthService,
    private activateRoute: ActivatedRoute,
    private storageService: StorageService,

  ) {this.userType = authService.getUserType(); }

  ngOnInit(): void {
    this.activateRoute.params.subscribe((params) => {
      this.trainingsManager = params["manager"]??"self";
      console.log(this.trainingsManager);
    });
    this.getClients();
  }

  selectTab(ref) {
    if(ref){
      this.selectedTab = ref;
    }
  }

  getClients(){
    if(this.userType == 'agency'){
      this.agencyService.getPaginatedAgencyClients(this.page - 1, this.pageSize, this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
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

          this.clients = data.content;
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
    else{
      this.clientService.getPaginatedClients(this.page - 1, this.pageSize).subscribe(
        data => {
          // console.table(data.content);
          this.totalItems = data.totalElements;
          this.first = data.first;
          this.last = data.last;

          if(this.page * this.pageSize > data.totalElements){
            this.showin = data.totalElements;
          }
          else{
            this.showin = this.page * this.pageSize;
          }

          this.clients = data.content;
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

  clearFilters(){
    this.agencyFilter     = "";
    this.trainingFilter     = "";
    this.startDateFilter   = "";
    this.endDateFilter   = "";
    this.directorateFilter   = "";
  }


  newPage(){
    this.router.navigate([`/agency/trainings/new/${this.trainingsManager}`]);
 }


}
