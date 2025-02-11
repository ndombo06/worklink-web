import { Component, Input, OnChanges, Output, EventEmitter, SimpleChanges, TemplateRef } from '@angular/core';
import { VehicleBookingService } from 'src/app/shared/services/vehicle-booking.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { StorageService } from 'src/app/shared/services/storage.service';
import { AuthService } from 'src/app/shared/services/auth.service';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-bookings-table',
    templateUrl: './jobs-table-ui.component.html',
    styleUrls: ['./jobs-table.component.css'],
    standalone: false
})
export class JobsTableComponent implements OnChanges {
  @Input() agencyFilter: string = '';
  @Input() searchCriteria: string = '';
  @Input() clientFilter: string = '';
  @Input() startDateFilter: string = '';
  @Input() endDateFilter: string = '';
  @Input('transportStatus') transportStatus = '';
  @Input() log: any[] = []; // Receives filtered bookings
  @Input() selectedTab: string = ''; // Receives selectedTab from Parent
  @Input() searchTerm: string = ''; // Receives search term from Parent

  @Output() updated = new EventEmitter<boolean>();

  selectedBookings: any[] = [];
  selectedJob: any;
  isLoading: boolean = false; // Loading state
  page = 1;
  pageSize = 100;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;
 // vehicles: [];
  selectedVehicle: any;
  userType: any;
  bookingDetails: any;
  errorMessage: null;
bookingId: any;
vehicles: any[] = []; // Vehicles displayed in the table
  allVehicles: any[] = []; // All vehicles fetched
currency = environment.currency;



  constructor(
    private authService: AuthService,
    private bookingService: VehicleBookingService,
    private modalService: NgbModal,
    private storageService: StorageService,

  ) {
    this.userType = authService.getUserType();

  }

  ngOnChanges(changes: SimpleChanges): void {
    // if (changes['transportStatus']) {
    //   this.fetchBookings();
    // }
    this.filterVehicles();
    console.log(this.transportStatus);
    this.vehicles = [];
    this.getVehicleBookingStatus();

    if (changes['log']) {
      console.log('Updated Bookings:', this.log);
    }
   }

  //  getVehicleBookingStatus(){
  //   this.bookingService.getAgencyLogsByStatus(this.transportStatus,this.storageService.decrypt(localStorage.getItem('agentId')),this.page - 1, this.pageSize, null,null,null, null).subscribe(
  //     data => {
  //       this.totalItems = data.totalElements;
  //       this.first = data.first;
  //       this.last = data.last;
  //       if(this.page * this.pageSize > data.totalElements)
  //         this.showin = data.totalElements;
  //       else
  //         this.showin = this.page * this.pageSize;
  //       this.vehicles = data.content;
  //       console.log('Vehicles inside the api:',this.vehicles)
  //     }
  //   );
  // }

  getVehicleBookingStatus() {
    this.bookingService.getAgencyLogsByStatus(
      this.selectedTab,
      localStorage.getItem('agentId'),
      0,
      10,
      null,
      null,
      null,
      null
    ).subscribe(data => {
      this.allVehicles = data.content.map(vehicle => {
        vehicle.daysHired = this.calculateDaysHired(vehicle.start, vehicle.end);
        return vehicle;
      });

      this.filterVehicles();
    });
  }

  // Filter vehicles based on searchTerm and selectedTab
  filterVehicles() {
    this.vehicles = this.allVehicles.filter(vehicle =>
      vehicle.status === this.selectedTab &&
      (
        !this.searchTerm || // If searchTerm is empty, don't filter by text
        vehicle.id.toString().includes(this.searchTerm) ||
        vehicle.vehicle.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        vehicle.vehicle.model.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        vehicle.vehicle.regno.toLowerCase().includes(this.searchTerm.toLowerCase())
      )
    );
  }


  // Helper function to calculate days hired
  calculateDaysHired(start: string, end: string): number {
    const startDate = new Date(start);
    const endDate = new Date(end);

    // Calculate difference in time (milliseconds)
    const differenceInTime = endDate.getTime() - startDate.getTime();

    // Convert milliseconds to days
    const differenceInDays = differenceInTime / (1000 * 3600 * 24);

    return Math.ceil(differenceInDays); // Round up to include partial days as full days
  }


  //   // Fetch records filtered by transportStatus
  //   fetchBookings(): void {
  //     if (!this.transportStatus) return;

  //     this.isLoading = true;
  //     this.bookingService.getVehicleBookingsByStatus(this.transportStatus).subscribe(
  //       (response) => {
  //         this.bookings = response.content || [];
  //         this.isLoading = false;
  //         console.log(`Bookings for status ${this.transportStatus}:`, this.bookings);
  //       },
  //       (error) => {
  //         console.error('Error fetching bookings:', error);
  //         this.isLoading = false;
  //       }
  //     );
  //   }

  // calculateDays(start: string, end: string): number {
  //   const startDate = new Date(start);
  //   const endDate = new Date(end);
  //   const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
  //   return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  // }

  // viewDetails(ref: any, modal: any): void {
  //   this.selectedJob = ref;
  //   this.selectedBookings = ref;

  //   // Filter or assign specific bookings for selectedJob
  //   // this.selectedBookings = this.bookings.filter(
  //   //   booking => booking.id === ref.id
  //   // );

  //   //console.log("Selected Job:", this.selectedJob);
  //   console.log("Selected Bookings:", this.selectedBookings);

  //   this.modalService.open(modal, { centered: true, size: 'lg' });
  // }

  // View Details: Open modal
  viewDetails(vehicles: any, modalContent: TemplateRef<any>): void {
    // this.selectedJob = booking;
    this.selectedVehicle = vehicles;
    this.modalService.open(modalContent, { ariaLabelledBy: 'modal-basic-title', backdrop: true, centered: true });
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

  // // Refresh Data After Changes
  refreshPage(event: any): void {
    this.updated.emit(true);
    this.getVehicleBookingStatus();
  }


  // // Refresh table data
  // refresh(): void {
  //   this.fetchBookings();
  //   this.updated.emit(true);
  // }

}
