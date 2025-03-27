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

@Component({
    selector: 'app-bookings-table',
    templateUrl: './jobs-table-ui.component.html',
    styleUrls: ['./jobs-table.component.css'],
    standalone: false,
})
export class JobsTableComponent implements OnChanges {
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

        effect(() => {
            if (this.updatedBookings()) {
                this.updated.emit(true);
                this.getVehicleBookingStatus();
            }
        });
    }

    ngOnChanges(changes: SimpleChanges): void {
        this.filterVehicles();
        this.vehicles = [];
        this.getVehicleBookingStatus();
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
