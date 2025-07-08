import { ClientService } from './../../../shared/services/client.service';
import { ServicesService } from './../../../shared/services/services.service';
import { Component, OnInit, computed, effect, resource, signal } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { AuthService } from 'src/app/shared/services/auth.service';
import { UsersService } from 'src/app/shared/services/users.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { environment } from 'src/environments/environment';
import { ActivatedRoute, Router } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
declare var $: any;

interface Page<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    last: boolean;
    first: boolean;
    size: number;
    number: number;
}

@Component({
    selector: 'app-agencies-list',
    templateUrl: environment.isCarRental ? './agencies-list.component.html' : 'worklink-agency-list.html',
    styleUrls: ['./agencies-list.component.css'],
    standalone: false
})
export class AgenciesListComponent implements OnInit {

    // Search filter as signal
    searchQuery = signal('');
    agencyTypeFilter = signal('');

    // UI state as signals
    userList = signal<any[]>([]);
    showUsers = signal(false);
    services = signal<any[]>([]);
    agencyId = signal<number | null>(null);
    selectedAgency = signal<any>(null);
    submitted = signal(false);

    // Modal state for activation/deactivation
    pendingAgencyRef: any = null;
    pendingAgencyName: string = '';

    // Pagination state as signals
    pageNumber = signal(0);
    pageSize = signal(20);
    sortBy = signal('name');
    directionAsc = signal(true);

    // Forms
    addForm: UntypedFormGroup;
    editForm: UntypedFormGroup;

    // Computed resource parameters
    resourceParams = computed(() => ({
        page: this.pageNumber(),
        size: this.pageSize(),
        sort: this.sortBy(),
        direction: this.directionAsc(),
        searchQuery: this.searchQuery(),
        agencyType: this.agencyTypeFilter()
    }));

    // Define the type for our resource parameters
    private resourceParamsType = {
        page: 0,
        size: 20,
        sort: 'name',
        direction: true,
        searchQuery: '',
        agencyType: ''
    };

    // Resource for agencies
    agenciesResource = resource<Page<any>, typeof this.resourceParamsType>({
        request: () => ({
            page: this.pageNumber(),
            size: this.pageSize(),
            sort: this.sortBy(),
            direction: this.directionAsc(),
            searchQuery: this.searchQuery(),
            agencyType: this.agencyTypeFilter()
        }),
        loader: async ({ request }) => {
            if (this.userType === 'admin') {
                return await lastValueFrom(this.agencyService.getPaginatedAgencies(
                    request.page,
                    request.size,
                    request.agencyType,
                    request.searchQuery,
                    undefined,
                    undefined,
                    request.sort,
                    request.direction
                ));
            } else {
                return await lastValueFrom(this.clientService.getPaginatedClientAgencies(
                    request.page,
                    request.size,
                    this.storageService.decrypt(localStorage.getItem('clientId'))
                ));
            }
        }
    });

    // Computed properties for UI
    agencies = computed(() => {
        const content = this.agenciesResource.value()?.content;
        return Array.isArray(content) ? content : [];
    });

    totalItems = computed(() => this.agenciesResource.value()?.totalElements || 0);
    first = computed(() => this.agenciesResource.value()?.first || false);
    last = computed(() => this.agenciesResource.value()?.last || false);
    showin = computed(() => {
        const total = this.totalItems();
        const page = this.pageNumber();
        const size = this.pageSize();
        return (page + 1) * size > total ? total : (page + 1) * size;
    });

    userType: string;

    private searchSubject = new Subject<string>();
    private destroy$ = new Subject<void>();

    constructor(
        private toast: ToastrService,
        private modalService: NgbModal,
        private fb: UntypedFormBuilder,
        private agencyService: AgencyService,
        private servicesService: ServicesService,
        private authService: AuthService,
        private usersService: UsersService,
        private clientService: ClientService,
        private storageService: StorageService,
        private router: Router,
        private route: ActivatedRoute
    ) {
        this.userType = authService.getUserType();

        // Initialize sortBy with a default value
        this.sortBy.set('name');

        // Set up effect to refresh agencies when filters change
        effect(() => {
            // This will run whenever any of the dependencies change
            console.log('Filters changed, refreshing agencies');
            console.log('Filters:', this.searchQuery(), this.agencyTypeFilter());
            console.log('Page:', this.pageNumber());
            console.log('Sort:', this.sortBy(), this.directionAsc());

            // Update URL with current state
            this.updateUrlWithState();
        });
    }

    ngOnInit(): void {
        // Setup debounced search
        this.searchSubject.pipe(
            debounceTime(400), // Wait 400ms after last keystroke
            distinctUntilChanged(),
            takeUntil(this.destroy$)
        ).subscribe(term => {
            this.searchQuery.set(term);
            // Don't auto-apply filter here to allow for Enter key press
        });

        // Initialize forms
        this.formInit();
        this.editForm = this.fb.group({
            id: 0
        });

        // Get services for dropdowns
        this.getServices();

        // Read URL parameters and set initial state
        this.route.queryParams.subscribe(params => {
            if (params['page']) this.pageNumber.set(Number(params['page']));
            if (params['size']) this.pageSize.set(Number(params['size']));
            if (params['sortBy']) this.sortBy.set(params['sortBy']);
            if (params['directionAsc']) this.directionAsc.set(params['directionAsc'] === 'true');
            if (params['searchQuery']) this.searchQuery.set(params['searchQuery']);
            if (params['agencyType']) this.agencyTypeFilter.set(params['agencyType']);
        });

        // Load initial data
        this.getAgencies();
    }

    // Update URL with current state
    updateUrlWithState(): void {
        // Build query params object with current state
        const queryParams: any = {
            page: this.pageNumber(),
            size: this.pageSize(),
            sortBy: this.sortBy(),
            directionAsc: this.directionAsc().toString()
        };

        // Add filter values if they exist
        if (this.searchQuery()) queryParams.searchQuery = this.searchQuery();
        if (this.agencyTypeFilter()) queryParams.agencyType = this.agencyTypeFilter();

        // Update URL without reloading the page
        this.router.navigate([], {
            relativeTo: this.route,
            queryParams: queryParams,
            queryParamsHandling: 'merge', // Keep existing query params
            replaceUrl: true // Replace the current URL to avoid adding to browser history
        });
    }

    formInit() {
        this.addForm = this.fb.group({
            name: ['', Validators.required],
            logo: [''],
            // email: ['', Validators.required],
            status: ['ACTIVE'],
            agencyType: ['DEFAULT'],
            serviceId: ['', Validators.required],
            address: this.fb.group({
                firstLine: ['', Validators.required],
                postcode: ['', Validators.required],
                town: ['', Validators.required],
            }),
            telephone: ['', Validators.required],
            administratorCreateDto: this.fb.group({
                adminEmail: ['', Validators.required],
                firstname: ['', Validators.required],
                lastname: ['', Validators.required],
            }),
            billingEmail: ['', Validators.required],
        });
    }

    handlePageChange(event: string) {
        if (event === 'next' && !this.last()) {
            this.pageNumber.set(this.pageNumber() + 1);
        } else if (event === 'prev' && this.pageNumber() > 0) {
            this.pageNumber.set(this.pageNumber() - 1);
        }

        this.getAgencies();
    }

    resetPageNumber(): void {
        this.pageNumber.set(0);
    }

    getServices() {
        this.servicesService.getPaginatedServices(0, 100).subscribe(
            data => {
                this.services.set(data.content);
                console.log(this.services());
            }
        );
    }

    getAgencies() {
        // Refresh the resource to load agencies with current filters
        this.agenciesResource.reload();
    }

    applyFilter(): void {
        this.resetPageNumber();
        this.getAgencies();
    }

    clearFilters(): void {
        this.searchQuery.set('');
        this.agencyTypeFilter.set('');
        this.resetPageNumber();
        this.getAgencies();
    }

    sort(field: string): void {
        // Reset to first page when sorting
        this.pageNumber.set(0);

        if (this.sortBy() === field) {
            // Toggle sorting direction
            this.directionAsc.set(!this.directionAsc());
        } else {
            // Set new column to sort by
            this.sortBy.set(field);
            this.directionAsc.set(true);
        }

        // Reload agencies with new sorting
        this.getAgencies();
    }

    openModal(modal) {
        this.modalService.open(modal, { centered: true, size: 'xl' });
    }

    openBigModal(modal, ref) {
        this.agencyId.set(ref);
        this.getUsers();
        this.modalService.open(modal, { centered: true, size: 'xl' });
    }

    newAgency(form: UntypedFormGroup) {
        this.submitted.set(true);
        if (form.valid) {
            this.agencyService.createAgency(form.value).subscribe(
                resp => {
                    this.modalService.dismissAll();
                    this.getAgencies();
                    this.toast.success('Agency Added Successfully');
                    this.submitted.set(false);
                }
            );
        }
        else {
            this.toast.warning('Missing Required Info.');
        }
    }

    updateAgency(form: UntypedFormGroup) {
        this.submitted.set(true);
        if (form.valid) {
            this.agencyService.updateAgency(form.value).subscribe(
                resp => {
                    this.modalService.dismissAll();
                    this.getAgencies();
                    this.toast.success('Agency Updated Successfully');
                    this.submitted.set(false);
                }
            );
        }
        else {
            this.toast.warning('Missing Required Info.');
        }
    }

    loadAgency(ref, modal) {
        if (ref) {
            const agency = this.agencies().find(a => a.agencyId === ref);
            if (agency) {
                this.selectedAgency.set(agency);
                this.editForm = this.fb.group({
                    agencyId: [agency.agencyId, Validators.required],
                    name: [agency.name, Validators.required],
                    address: this.fb.group({
                        firstLine: [agency.address.firstLine],
                        postcode: [agency.address.postcode],
                        town: [agency.address.town],
                        country: [agency.address.country],
                    }),
                    telephone: [agency.telephone],
                    billingEmail: [agency.billingEmail],
                });
            }

            this.openModal(modal);
        }
    }

    getServiceId(ref) {
        let sid;
        if (ref) {
            this.services().forEach(r => {
                if (r.name == ref) {
                    sid = r.id;
                }
            });
        }

        return sid;
    }

    validateEmail(email) {
        const re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return re.test(email);
    }

    checkEmail(ele) {
        var typed = ele.target.value;

        if (this.validateEmail(typed)) {
            $(ele.target).removeClass('is-invalid');
            $(ele.target).addClass('is-valid');
        }
        else {
            $(ele.target).removeClass('is-valid');
            $(ele.target).addClass('is-invalid');
        }
    }

    getUsers() {
        this.usersService.getPaginatedAgencyUsers(0, 100, this.agencyId()).subscribe(
            data => {
                this.userList.set(data.content);
                this.showUsers.set(true);
            }
        );
    }

    getName(name) {
        if (name) {
            return name.replace(/_/g, " ");
        }

        return '';
    }

    activateUser(ref, role, enable) {
        let formData: UntypedFormGroup = this.fb.group({
            userId: ref,
            roleName: role,
            enabled: enable
        });

        this.usersService.enableUser(formData.value).subscribe(
            resp => {
                this.toast.success('User Status Changed.')
                this.getUsers();
            }
        );
    }

    openActivationModal(ref, agencyName = 'this agency', modal) {
        if (ref) {
            this.pendingAgencyRef = ref;
            this.pendingAgencyName = agencyName;
            this.modalService.open(modal, { centered: true });
        }
        else {
            this.toast.warning('Missing Required Info.');
        }
    }

    activateAgent() {
        if (this.pendingAgencyRef) {
            this.agencyService.activateAgency(this.pendingAgencyRef).subscribe(
                resp => {
                    this.modalService.dismissAll();
                    this.getAgencies();
                    this.toast.success('Agency and all associated users have been activated successfully. Notification emails have been sent.');
                    this.pendingAgencyRef = null;
                    this.pendingAgencyName = '';
                },
                err => {
                    this.modalService.dismissAll();
                    if (err.status == 0) {
                        this.toast.error('Network Connection Failure');
                    } else if (err.status == 500) {
                        this.toast.error('Internal Server Error: ' + (err.error?.message || 'Unknown error occurred'));
                    } else {
                        this.toast.error('Error activating agency: ' + (err.error?.message || 'Unknown error occurred'));
                    }
                    this.pendingAgencyRef = null;
                    this.pendingAgencyName = '';
                }
            );
        }
        else {
            this.toast.warning('Missing Required Info.');
        }
    }

    openDeactivationModal(ref, agencyName = 'this agency', modal) {
        if (ref) {
            this.pendingAgencyRef = ref;
            this.pendingAgencyName = agencyName;
            this.modalService.open(modal, { centered: true });
        }
        else {
            this.toast.warning('Missing Required Info.');
        }
    }

    deactivateAgent() {
        if (this.pendingAgencyRef) {
            this.agencyService.deactivateAgency(this.pendingAgencyRef).subscribe(
                resp => {
                    this.modalService.dismissAll();
                    this.getAgencies();
                    this.toast.success('Agency and all associated users have been deactivated successfully. Notification emails have been sent.');
                    this.pendingAgencyRef = null;
                    this.pendingAgencyName = '';
                },
                err => {
                    this.modalService.dismissAll();
                    if (err.status == 0) {
                        this.toast.error('Network Connection Failure');
                    } else if (err.status == 500) {
                        this.toast.error('Internal Server Error: ' + (err.error?.message || 'Unknown error occurred'));
                    } else {
                        this.toast.error('Error deactivating agency: ' + (err.error?.message || 'Unknown error occurred'));
                    }
                    this.pendingAgencyRef = null;
                    this.pendingAgencyName = '';
                }
            );
        }
        else {
            this.toast.warning('Missing Required Info.');
        }
    }

    onSearchChange(term: string): void {
        this.searchSubject.next(term);
    }

    ngOnDestroy(): void {
        // Clean up subscriptions
        this.destroy$.next();
        this.destroy$.complete();

        // Any other cleanup from your existing ngOnDestroy if it exists
    }
}
