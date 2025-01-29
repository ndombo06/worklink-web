import { AgencyService } from './../../../shared/services/agency.service';
import { ClientService } from './../../../shared/services/client.service';
import { ToastrService } from 'ngx-toastr';
import { Component, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { AuthService } from 'src/app/shared/services/auth.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { Router } from '@angular/router';
import { StatisticsService } from 'src/app/shared/services/statistics.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';
import { VehicleBookingService } from 'src/app/shared/services/vehicle-booking.service';
import { HttpClient } from '@angular/common/http';

@Component({
    selector: 'app-agency-jobs-list',
    templateUrl: './agency-bookings-list.component.html',
    styleUrls: ['./agency-jobs-list.component.css'],
    standalone: false
})
export class AgencyJobsListComponent implements OnInit {

  // statusCounts: { [key: string]: number } = {
  //   BOOKED: 0,
  //   RESERVED: 0,
  //   AUTHORIZED: 0,
  //   CANCELLED: 0,
  // };

  agencyFilter  : string= "";
  clientFilter  : string= "";
  startDateFilter: string= "";
  endDateFilter: string= "";
  searchCriteria: string= "";
  transportStatus: any;

  selectedTab: string = 'BOOKED';
  clients: any;

  page: number =1;
  pageSize = 25;
  totalItems = 0;
  showin = 0;
  first: boolean;
  updated: boolean = false;
  last: boolean;
  shiftsSummary: any;
  userType: string;
  link = environment.baseUrl+'/guest/transport/request/'+localStorage.getItem('agentId')+'#guest-land';
  bookingDetails: any;
  errorMessage: any;

filteredBookings: any[] = [];  // Store API response
bookingId: number | null = null; // Input for filtering
baseUrl: string = 'http://94.72.116.223:8300/api/v1/vehicle-booking/agency/1/0/20';


  constructor(
    private http : HttpClient,
    private toast : ToastrService,
    private clientService : ClientService,
    private agencyService : AgencyService,
    private router: Router,
    private statisticsService: StatisticsService,
    private authService: AuthService,
    private storageService: StorageService,
    private modalService: NgbModal,
    private bookingService: VehicleBookingService

  ) {this.userType = authService.getUserType(); }

  ngOnInit(): void {
    this.getStats();
    this.fetchBookings();


  }



    // Fetch bookings by transport status
    fetchBookings(): void {
      this.bookingService.getVehicleBookingsByStatus(this.selectedTab).subscribe(
        (response) => {
          if (response && response.content) {
            this.filteredBookings = response.content; // Ensure it's an array
          } else {
            this.filteredBookings = [];
          }
        },
        (error) => {
          console.error('Error fetching bookings:', error);
          this.filteredBookings = [];
        }
      );
    }

    // Fetch a booking by ID and update filteredBookings
    fetchFilteredBookings(): void {
      if (!this.bookingId) {
        alert('Please enter a valid Booking ID');
        return;
      }

      this.bookingService.getVehicleBookingById(this.bookingId).subscribe(
        (response) => {
          if (response) {
            this.filteredBookings = [response]; // Store as array for consistency
          } else {
            this.filteredBookings = [];
          }
        },
        (error) => {
          console.error('Error fetching booking:', error);
          this.filteredBookings = [];
        }
      );
    }


  getBookingById(id: number): void {
    this.bookingService.getVehicleBookingById(id).subscribe(
      (response) => {
        this.bookingDetails = response;
        console.log('Booking Details:', this.bookingDetails);
        this.errorMessage = null;
      },
      (error) => {
        console.error('Error fetching booking details:', error);
      }
    );
  }



  selectTab(ref) {
      this.selectedTab = ref;
  }

  refreshPage(changes): void {
    console.log("Transport List Updated");
    this.ngOnInit();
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

  openModal(modal: any){
    this.modalService.open(modal, {centered: true});
  }

  clearFilters(){
    this.agencyFilter     = "";
    this.clientFilter     = "";
    this.startDateFilter   = "";
    this.endDateFilter   = "";
    this.searchCriteria   = "";
  }


  newPage(){
    this.router.navigate(['/agency/jobs/new']);
  }


  getStats(){
    this.statisticsService.getAgencyTransportShiftsDashboard( this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
      data => {
        this.shiftsSummary = data;
        console.log(this.shiftsSummary)
      }
    );
}

// fetchStatusCounts(): void {
//   this.vehicleService.getVehicleStatusCounts().subscribe(
//     (counts) => {
//       this.statusCounts = counts;
//       console.log('Vehicle Status Counts:', this.statusCounts);
//     },
//     (error) => {
//       console.error('Error fetching vehicle status counts:', error);
//     }
//   );
// }

copyMessage(val: string){
  const selBox = document.createElement('textarea');
  selBox.style.position = 'fixed';
  selBox.style.left = '0';
  selBox.style.top = '0';
  selBox.style.opacity = '0';
  selBox.value = val;
  document.body.appendChild(selBox);
  selBox.focus();
  selBox.select();
  document.execCommand('copy');
  document.body.removeChild(selBox);
  this.toast.info("Copied the text: " + val);
}


}
