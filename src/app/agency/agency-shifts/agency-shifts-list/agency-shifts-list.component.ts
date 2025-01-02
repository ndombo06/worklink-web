import { AgencyService } from './../../../shared/services/agency.service';
import { ClientService } from './../../../shared/services/client.service';
import { ToastrService } from 'ngx-toastr';
import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/shared/services/auth.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { Router } from '@angular/router';
import { StatisticsService } from 'src/app/shared/services/statistics.service';

@Component({
    selector: 'app-agency-shifts-list',
    templateUrl: './agency-shifts-list.component.html',
    styleUrls: ['./agency-shifts-list.component.css'],
    standalone: false
})
export class AgencyShiftsListComponent implements OnInit {

  agencyFilter  : string= "";
  clientFilter  : string= "";
  startDateFilter: string= "";
  endDateFilter: string= "";
  directorateFilter: string= "";

  selectedTab: string = 'new';
  clients: any;

  page: number =1;
  pageSize = 25;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  userType: string;
  shiftsSummary?: any;

  constructor(
    private toast : ToastrService,
    private clientService : ClientService,
    private agencyService : AgencyService,
    private router: Router,
    private authService: AuthService,
    private storageService: StorageService,
    private statisticsService: StatisticsService,

  ) {this.userType = authService.getUserType(); }

  ngOnInit(): void {
    this.getClients();
    this.getStats();
  }

   selectTab(ref) {
    if(ref){
      this.selectedTab = ref;
    }
  }

  async reloadTab() {
    var ref = this.selectedTab.toString();
    this.selectedTab = "";
    await this.delay(1);
    if(ref){
      console.log("tab change");
      this.selectedTab = ref;
    }
  }

   delay(ms: number) {
    return new Promise( resolve => setTimeout(resolve, ms) );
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

  getStats(){
    if(this.userType == 'agency'){
      this.statisticsService.getAgencyShiftsDashboard(this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
        data => {
          this.shiftsSummary = data;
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
    this.clientFilter     = "";
    this.startDateFilter   = "";
    this.endDateFilter   = "";
    this.directorateFilter   = "";
  }


  newPage(){
    this.router.navigate(['/agency/shifts/new']);
  }


}
