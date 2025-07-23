import { AgencyService } from './../../../shared/services/agency.service';
import { ClientService } from './../../../shared/services/client.service';
import { ToastrService } from 'ngx-toastr';
import { Component, OnInit, signal, OnDestroy, computed, resource, inject } from '@angular/core';
import { AuthService } from 'src/app/shared/services/auth.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { Router } from '@angular/router';
import { StatisticsService } from 'src/app/shared/services/statistics.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';
import { VehicleBookingService } from 'src/app/shared/services/vehicle-booking.service';
import { HttpClient } from '@angular/common/http';
import { Subject, lastValueFrom } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';

@Component({
    selector: 'app-agency-jobs-list',
    templateUrl: './agency-bookings-list.component.html',
    styleUrls: ['./agency-jobs-list.component.css'],
    standalone: false
})
export class VehicleBookingsListComponent implements OnInit, OnDestroy {
    private searchSubject = new Subject<string>();
    private destroy$ = new Subject<void>();

    updateBookings = signal(false)
    executeRefreshBookings = this.refreshBookings.bind(this)

    // Agency filter signal (only for admin users)
    searchAgencyId = signal<number | null>(null);

    // Resource for agencies (only for admin users)
    agenciesResource = resource<any[], {}>({
        request: () => ({}),
        loader: async () => {
            if (this.userType !== 'admin') return [];
            const result = await lastValueFrom(this.agencyService.getAllAgencies());
            return Array.isArray(result) ? result : [];
        },
    });

    // Computed property for agencies
    agencies = computed(() => {
        return this.agenciesResource.value() || [];
    });

    agencyFilter: string = "";
    clientFilter: string = "";
    startDateFilter: string = "";
    endDateFilter: string = "";
    searchCriteria: string = "";
    transportStatus: any;

    selectedTab: string = 'BOOKED';
    searchTerm: string = ''; // User's search term
    start: Date = null;
    end: Date = null;

    clients: any;

    page: number = 1;
    pageSize = 25;
    totalItems = 0;
    showin = 0;
    first: boolean;
    updated: boolean = false;
    last: boolean;
    shiftsSummary: any;
    userType: string;
    link = environment.baseUrl + '/guest/transport/request/' + localStorage.getItem('agentId') + '#guest-land';
    bookingDetails: any;
    errorMessage: any;

    constructor(
        private http: HttpClient,
        private toast: ToastrService,
        private clientService: ClientService,
        private agencyService: AgencyService,
        private router: Router,
        private statisticsService: StatisticsService,
        private authService: AuthService,
        private storageService: StorageService,
        private modalService: NgbModal,
        private bookingService: VehicleBookingService,
    ) {
        this.userType = authService.getUserType();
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



    selectTab(ref) {
        this.selectedTab = ref;
    }

    // TODO: Find out if this is still required
    refreshPage(changes): void {
        console.log("refreshing page")
    }

    resetFilters() {
        this.start = null;
        this.end = null;
        this.searchCriteria = null;
        this.searchAgencyId.set(null);
    }

    // Handle agency filter change
    onAgencyChange(agencyId: number | null): void {
        this.searchAgencyId.set(agencyId);
        this.updateBookings.set(true);
    }


    refreshBookings(): void {
        this.updateBookings.set(true)
    }

    async reloadTab() {
        var ref = this.selectedTab.toString();
        this.selectedTab = "";
        await this.delay(1);
        if (ref) {
            this.selectedTab = ref;
        }
    }

    delay(ms: number) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    getClients() {
        if (this.userType == 'agency') {
            this.clientService.getPaginatedClients(0, 1000, null, null, null, this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
                data => {
                    console.table(data.content);
                    this.totalItems = data.totalElements;
                    this.first = data.first;
                    this.last = data.last;

                    if (this.page * this.pageSize > data.totalElements) {
                        this.showin = data.totalElements;
                    }
                    else {
                        this.showin = this.page * this.pageSize;
                    }

                    this.clients = data.content;
                },
                err => {

                    if (err.status == 0) {
                        this.toast.error('Network Connection Failure');
                    }
                    else if (err.error?.message) {
                        this.toast.error(err.error.message);
                    } else if (err.status == 500) {
                        this.toast.error('Internal Server Error')
                    }

                }
            );
        }
        else {
            this.clientService.getPaginatedClients(this.page - 1, this.pageSize).subscribe(
                data => {
                    // console.table(data.content);
                    this.totalItems = data.totalElements;
                    this.first = data.first;
                    this.last = data.last;

                    if (this.page * this.pageSize > data.totalElements) {
                        this.showin = data.totalElements;
                    }
                    else {
                        this.showin = this.page * this.pageSize;
                    }

                    this.clients = data.content;
                },
                err => {

                    if (err.status == 0) {
                        this.toast.error('Network Connection Failure');
                    }
                    else if (err.error?.message) {
                        this.toast.error(err.error.message);
                    } else if (err.status == 500) {
                        this.toast.error('Internal Server Error')
                    }

                }
            );
        }
    }

    openModal(modal: any) {
        this.modalService.open(modal, { centered: true, size: 'md' });
    }

    clearFilters() {
        this.agencyFilter = "";
        this.clientFilter = "";
        this.startDateFilter = "";
        this.endDateFilter = "";
        this.searchCriteria = "";
    }


    newPage() {
        this.router.navigate(['/agency/jobs/new']);
    }


    getStats() {
        this.statisticsService.getAgencyTransportShiftsDashboard(this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
            data => {
                this.shiftsSummary = data;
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

    copyMessage(val: string) {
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

    ngOnInit(): void {
        this.searchSubject.pipe(
            debounceTime(400),
            distinctUntilChanged(),
            takeUntil(this.destroy$)
        ).subscribe(term => {
            this.searchTerm = term;
            this.updateBookings.set(true);
        });

        this.getClients();
    }

    onSearchChange(term: string): void {
        this.searchSubject.next(term);
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
