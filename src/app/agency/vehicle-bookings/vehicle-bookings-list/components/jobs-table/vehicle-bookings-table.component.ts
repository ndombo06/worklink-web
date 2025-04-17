import {
    Component,
    Input,
    OnChanges,
    Output,
    EventEmitter,
    SimpleChanges,
    TemplateRef,
    input,
    effect,
} from '@angular/core';
import { VehicleBookingService } from 'src/app/shared/services/vehicle-booking.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { StorageService } from 'src/app/shared/services/storage.service';
import { AuthService } from 'src/app/shared/services/auth.service';
import { environment } from 'src/environments/environment';
import { Router } from '@angular/router';
// import { VehicleBooking } from 'src/app/shared/models/VehicleResponse';
import { Page } from 'src/app/shared/models/page.model';
import { VehicleBooking } from 'src/app/shared/models/VehicleBookingResponse';

@Component({
    selector: 'app-bookings-table',
    templateUrl: './vehicle-bookings-table-ui.component.html',
    styleUrls: ['./vehicle-bookings-table.component.css'],
    standalone: false,
})
export class VehicleBookingsTableComponent implements OnChanges {
    refreshBookings = this.refreshPage.bind(this)
    updatedBookings = input(false)

    @Input() agencyFilter: string = '';
    @Input() searchCriteria: string = '';
    @Input() clientFilter: string = '';
    @Input() startDateFilter: string = '';
    @Input() endDateFilter: string = '';
    @Input('transportStatus') transportStatus = '';
    @Input() log: any[] = []; // Receives filtered bookings
    @Input() selectedTab: string = ''; // Receives selectedTab from Parent
    // @Input() searchTerm: string = ''; // Receives search term from Parent
    @Input() start: Date = null;
    @Input() end: Date = null;

    @Output() updated = new EventEmitter<boolean>();

    selectedBookings: any[] = [];
    selectedJob: any;
    isLoading: boolean = false; // Loading state
    page: Page<VehicleBooking>;
    selectedVehicle: any;
    userType: any;
    bookingDetails: any;
    errorMessage: null;
    // bookingId: any;
    vehicles: any[] = []; // Vehicles displayed in the table
    allVehicles: any[] = []; // All vehicles fetched
    currency = environment.currency;

    sortBy: String = 'id';
    // sortOrder: any;
    directionAsc: Boolean = false;
    pageSize = 25;
    pageNumber = 0;


    constructor(
        private router: Router,
        private authService: AuthService,
        private bookingService: VehicleBookingService,
        private modalService: NgbModal,
        private storageService: StorageService
    ) {
        this.userType = authService.getUserType();

        effect(() => {
            if (this.updatedBookings()) {
                this.updated.emit(true);
                this.getVehicleBookingStatus();
            }
        });
    }

    ngOnChanges(changes: SimpleChanges): void { 
        this.vehicles = [];
        this.getVehicleBookingStatus();
    }

    sort(sortBy: string){
        this.pageNumber = 0;
        if(this.sortBy === sortBy) this.directionAsc = !this.directionAsc ;
        this.sortBy = sortBy;
        this.getVehicleBookingStatus();
      }
    
 

    debitNote(ref: String) {
        this.userType == 'agency' ?
            this.router.navigate(['/agency/billing/invoice/' + ref]) :
            this.router.navigate(['/admin/billing/invoicing/' + ref]);
    }


    getVehicleBookingStatus() {
        this.page = null;
        this.bookingService
            .getBookings(
                this.selectedTab,
                this.storageService.decrypt(localStorage.getItem('agentId')) ?? '',
                this.pageNumber ,
                this.pageSize,
                this.start!=null?new Date(this.start)?.toISOString():'',
                this.end!=null?new Date(this.end)?.toISOString():'', 
                this.searchCriteria,
                this.sortBy,
                this.directionAsc
            )
            .subscribe((data: Page<VehicleBooking>) => {

  

                this.page = data;

 
 
            });
    }

    daysHired(booking: VehicleBooking): number {
        const startDate = new Date(booking.start);
        const endDate = new Date(booking.end);
        endDate.setHours(endDate.getHours() + 1); // Add an hour to the enddate for the grace period
        const timeDifference = endDate.getTime() - startDate.getTime();
        return Math.ceil(timeDifference / (1000 * 60 * 60 * 24));
      }
    
  handlePageChange(event) {
    if(event == 'next'){
      this.pageNumber += 1;
    }else if(event == 'prev'){
      this.pageNumber -= 1;
    }
    this.getVehicleBookingStatus();
  }

  resetPageNumber(){
    this.pageNumber = 0;
  }
 
    // Helper function to calculate days hired



    // View Details: Open modal
    viewDetails(vehicles: any, modalContent: TemplateRef<any>): void {
        this.selectedVehicle = vehicles;
        this.modalService.open(modalContent, {
            ariaLabelledBy: 'modal-basic-title',
            backdrop: true,
            centered: true,
        });
    }

    getBookingById(id: number): void {
        this.bookingService.getVehicleBookingById(id).subscribe(
            (response) => {
                this.bookingDetails = response;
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
}
