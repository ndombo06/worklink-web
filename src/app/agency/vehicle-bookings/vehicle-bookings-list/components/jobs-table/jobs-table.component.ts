import {
    Component,
    Input,
    OnChanges,
    Output,
    EventEmitter,
    SimpleChanges,
    TemplateRef,
} from '@angular/core';
import { VehicleBookingService } from 'src/app/shared/services/vehicle-booking.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { StorageService } from 'src/app/shared/services/storage.service';
import { AuthService } from 'src/app/shared/services/auth.service';
import { environment } from 'src/environments/environment';
import { Router } from '@angular/router';

@Component({
    selector: 'app-bookings-table',
    templateUrl: './jobs-table-ui.component.html',
    styleUrls: ['./jobs-table.component.css'],
    standalone: false,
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
    pageSize = 25;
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
        private router: Router,
        private authService: AuthService,
        private bookingService: VehicleBookingService,
        private modalService: NgbModal,
        private storageService: StorageService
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


    handlePageChange(event) {
        if (this.totalItems - ((this.page - 1) * (this.pageSize + 1) - this.showin) <= 0)
            return (this.page = 0);

        if (event == 'next') {
            this.page += 1;
        } else if (event == 'prev' && this.page != 1) {
            this.page -= 1;
        }

        this.getVehicleBookingStatus();
    }


    debitNote(ref: String) {
        this.userType == 'agency' ?
            this.router.navigate(['/agency/billing/invoice/' + ref]) :
            this.router.navigate(['/admin/billing/invoicing/' + ref]);
    }


    getVehicleBookingStatus() {
        this.bookingService
            .getAgencyLogsByStatus(
                this.selectedTab,
                this.storageService.decrypt(localStorage.getItem('agentId')) ?? '',
                this.page - 1,
                this.pageSize,
                null,
                null,
                null,
                null
            )
            .subscribe((data) => {
                this.totalItems = data.totalElements;
                this.first = data.first;
                this.last = data.last;

                if (this.page * this.pageSize > data.totalElements) {
                    this.showin = data.totalElements;
                } else {
                    this.showin = this.page * this.pageSize;
                }

                this.allVehicles = data.content.map((vehicle) => {
                    vehicle.daysHired = this.calculateDaysHired(vehicle);
                    return vehicle;
                });

                this.filterVehicles();
            });
    }

    // Filter vehicles based on searchTerm and selectedTab
    filterVehicles() {
        this.vehicles = this.allVehicles.filter(
            (vehicle) =>
                vehicle.status === this.selectedTab &&
                (!this.searchTerm || // If searchTerm is empty, don't filter by text
                    vehicle.id.toString().includes(this.searchTerm) ||
                    vehicle.vehicle.name
                        .toLowerCase()
                        .includes(this.searchTerm.toLowerCase()) ||
                    vehicle.vehicle.model
                        .toLowerCase()
                        .includes(this.searchTerm.toLowerCase()) ||
                    vehicle.vehicle.regno
                        .toLowerCase()
                        .includes(this.searchTerm.toLowerCase()))
        );
    }

    // Helper function to calculate days hired
    calculateDaysHired(booking): number {
        const items = booking.invoices[0]?.invoiceItemResult;
        return items?.filter(
            (item) => item.description && item.description.includes('Car rental for')
        ).length; // Round up to include partial days as full days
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
