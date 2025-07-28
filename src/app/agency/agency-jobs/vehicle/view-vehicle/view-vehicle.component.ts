import { Component, OnInit } from '@angular/core';
import {
    UntypedFormBuilder,
    UntypedFormGroup,
    UntypedFormArray,
    Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { AuthService } from 'src/app/shared/services/auth.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { TransportService } from 'src/app/shared/services/transport.service';
import { UsersService } from 'src/app/shared/services/users.service';
import { RejectPopupComponent } from './reject-popup/reject-popup.component';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';
import { ShiftService } from 'src/app/shared/services/shift.service';

@Component({
    selector: 'app-view-vehicle',
    templateUrl: './view-vehicle.component.html',
    standalone: false,
})
export class ViewVehicleComponent implements OnInit {
    selectedTab: String = 'about';
    vehicleForm: UntypedFormGroup;
    vehicleId: any;
    vehicle: any;
    userType: any;
    comment: any;
    job: any;
    locations: any;
    showExcessMileageRate = false;

    private maxDailyMileage$ = new Subscription();

    constructor(
        private toast: ToastrService,
        private usersService: UsersService,
        private storageService: StorageService,
        private transportService: TransportService,
        private fb: UntypedFormBuilder,
        private router: Router,
        public dialog: MatDialog,
        private authService: AuthService,
        private activateRoute: ActivatedRoute,
        private modalService: NgbModal,
        private shiftsService: ShiftService
    ) {
        this.activateRoute.params.subscribe((params) => {
            this.vehicleId = params['id'];
            this.vehicleForm = this.fb.group({
                id: [this.vehicleId],
                name: [''],
                notes: [''],
                regno: [''],
                description: [
                    '',
                    [
                        Validators.required, // Field is required
                        Validators.maxLength(160), // Maximum 160 characters
                    ],
                ],
                stock: [''],
                status: [''],
                type: [''],
                agency: [''],
                locationIds: [[], Validators.required],

                doors: [''],
                seats: [''],
                model: [''],
                color: [''],
                carType: [''],
                transmissionType: [''],
                airConditioning: [''],
                fuelType: [''],
                engineNumber: [''],
                engineSize: [''],
                trackerId: [''],
                contactPerson: [''],
                contactPhone: [''],
                contactAddress: [''],
                depositAmt: [''],
                minHireDays: [''],
                maxDailyMileage: [''],
                excessMileageRate: [''],
                mileageRate: [''],
                mileage: [''],
                hourlyRate: [''],
                vehicleRates: this.fb.array([
                    this.fb.group({
                        rate: ['', Validators.required],
                        weekDay: ['MTF'],
                        desc: ['Mon - Fri'],
                    }),
                    this.fb.group({
                        rate: ['', Validators.required],
                        weekDay: ['SAT'],
                        desc: ['Sat'],
                    }),
                    this.fb.group({
                        rate: ['', Validators.required],
                        weekDay: ['SUN'],
                        desc: ['Sun'],
                    }),
                ]),
                // Tax-related form controls
                taxExempt: [false],
                taxInclusive: [''],
                customTaxRateId: ['']
            });

            // If maxDailyMileage changes to '' (value for Unlimited), set the excess charge to 0
            const maxDailyMileageControl = this.vehicleForm.get('maxDailyMileage');
            if (maxDailyMileageControl) {
                this.maxDailyMileage$.add(
                    maxDailyMileageControl.valueChanges.subscribe((value) => {
                        if (value === 0 || value === '0') {
                            this.showExcessMileageRate = false;
                            this.vehicleForm.patchValue({
                                excessMileageRate: 0,
                            });
                        } else {
                            this.showExcessMileageRate = true;
                        }
                    })
                );
            }

            this.userType = authService.getUserType();
        });
    }

    ngOnInit(): void {
        // Load locations first, then load vehicle data
        this.getLocations();
    }

    getLocations() {
        this.shiftsService.getPaginatedShiftLocations(0, 1000).subscribe((data) => {
            this.locations = data.content;
            console.log('Locations loaded:', this.locations);
            // Now that locations are loaded, get the vehicle data
            this.getVehicle();
        });
    }

    ngOnDestroy() {
        this.maxDailyMileage$.unsubscribe();
    }

    openPopup(): void {
        const dialogRef = this.dialog.open(RejectPopupComponent, {
            data: this.vehicle,
        });

        dialogRef.afterClosed().subscribe((result) => {
            this.ngOnInit();
        });
    }

    getVehicle() {
        this.transportService.findVehicleById(this.vehicleId).subscribe((data) => {
            this.vehicle = data;

            // Handle vehicleRates mapping
            if (data.vehicleRates && data.vehicleRates.length > 0) {
                const ratesArray = this.vehicleForm.get('vehicleRates') as UntypedFormArray;

                // Map backend rates to correct FormArray positions
                data.vehicleRates.forEach(backendRate => {
                    const formGroupIndex = ratesArray.controls.findIndex(
                        control => control.get('weekDay')?.value === backendRate.weekDay
                    );
                    if (formGroupIndex !== -1) {
                        ratesArray.at(formGroupIndex).patchValue({
                            rate: backendRate.rate,
                            // Keep existing weekDay and desc
                        });
                    }
                });

                // Remove vehicleRates from data before patching to avoid the index mismatch
                const { vehicleRates, ...restData } = data;
                this.vehicleForm.patchValue(restData);
            } else {
                this.vehicleForm.patchValue(data);
            }

            // Handle multiple locations
            if (data.locations && data.locations.length > 0) {
                const locationIds = data.locations.map(location => location.id);
                console.log('Setting locationIds:', locationIds);
                this.vehicleForm.patchValue({
                    locationIds: locationIds,
                });
            } else {
                console.log('No locations array found, checking single location...');
                // Fallback for backward compatibility with single location
                if (data.location && data.location.id) {
                    console.log('Setting single location ID:', data.location.id);
                    this.vehicleForm.patchValue({
                        locationIds: [data.location.id],
                    });
                } else {
                    console.log('No locations found at all');
                }
            }
        });
    }

    approveVehicle() {
        this.transportService.approveVehicle(this.vehicleId).subscribe((data) => {
            this.toast.success('Vehicle approved');
            this.ngOnInit();
        });
    }

    enableVehicle() {
        this.transportService.enableVehicle(this.vehicleId).subscribe((data) => {
            this.toast.success('Vehicle enabled');
            this.ngOnInit();
        });
    }

    disableVehicle() {
        this.transportService.disableVehicle(this.vehicleId).subscribe((data) => {
            this.toast.success('Vehicle disabled');
            this.ngOnInit();
        });
    }

    openModal(modal) {
        this.modalService.open(modal, { centered: true, size: 'md' });
    }

    selectTab(arg0: string) {
        this.vehicleForm.disable();

        this.selectedTab = arg0;
    }
    updateTab($event) {
        this.vehicleForm.disable();
        if ($event != null) this.selectedTab = $event;
        this.getVehicle();
    }
}
