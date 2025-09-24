import { Component, input, Input, OnInit, output, resource, signal } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { VehicleBooking } from 'src/app/shared/models/VehicleBookingResponse';
import { Vehicle, WeekDay } from 'src/app/shared/models/VehicleResponse';
import { AssetService } from 'src/app/shared/services/asset.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { VehicleBookingService } from 'src/app/shared/services/vehicle-booking.service';
import { AuthService } from 'src/app/shared/services/auth.service';
import { CurrencyService } from 'src/app/shared/services/currency.service';
import { CurrencyResolutionService } from 'src/app/shared/services/currency-resolution.service';

@Component({
    selector: 'app-create-vehicle-booking',
    templateUrl: './create-vehicle-booking.component.html',
    standalone: false
})
export class CreateVehicleBookingComponent implements OnInit {
    @Input('addForm') addForm: FormGroup = this.fb.group({
        firstname: ['', Validators.required],
        id: [null],
        surname: ['', Validators.required],
        email: ['', Validators.required],
        phone: ['', Validators.required],
        vehicleId: ['', Validators.required],
        locationId: [null],
        dropoffTime: [this.formatDateToLocalISOString(new Date(new Date().setDate(new Date().getDate() + 1)))],
        pickupTime: [this.formatDateToLocalISOString(new Date())],

        discount: [0],
        addons: this.fb.array([]),
        acceptTerms: [false]
    });

    onPhoneValidationChange(validationState: any): void {
        this.phoneValidationError.set(validationState.errorMessage || null);
    }

    phoneValidationError = signal<string | null>(null);


    refreshBookings = input<Function>();
    selectedVehicle: Vehicle;
    availableLocations: any[] = [];
    bookingSubmitted: boolean = false;
    bookingDetails: any = {};
    availableAddons: any[] = [];
    createdBooking: VehicleBooking;
    agencyId: any;
    userType: string;
    bookingLocationId: number | null = null; // Store the location ID from booking data
    total = signal(0)
    subTotal = signal(0)
    baseCurrency: string | null;

    formatter = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    });


    constructor(
        private fb: FormBuilder,
        private assetService: AssetService,
        private bookingService: VehicleBookingService,
        private storageService: StorageService,
        private toast: ToastrService,
        private authService: AuthService,
        private currencyService: CurrencyService,
        private currencyResolutionService: CurrencyResolutionService
    ) {
        this.agencyId = this.storageService.decrypt(localStorage.getItem('agentId'));
        this.userType = this.authService.getUserType();
        this.baseCurrency = this.currencyResolutionService.getCurrencyForContext(this.userType)

        // Initialize form with current date for pickup and current date + 1 day for dropoff
        const currentDate = new Date();
        const nextDayDate = new Date(currentDate);
        nextDayDate.setDate(nextDayDate.getDate() + 1);

        this.addForm.patchValue({
            pickupTime: this.formatDateToLocalISOString(currentDate),
            dropoffTime: this.formatDateToLocalISOString(nextDayDate)
        });
    }


    getHeaderCurrency(formatted = true) {
        return this.currencyResolutionService.getHeaderCurrency(formatted);
    }

    ngOnInit(): void {
        // Extract location ID from booking data if editing
        this.extractBookingLocationId();

        this.addForm.valueChanges.subscribe(values => {
            // Update signals when form changes
            if (this.selectedVehicle) {
                this.total.set(this.getTotalAmount());
                this.subTotal.set(this.getAfterDiscountAmount());
            }

            // Re-extract location ID when form values change (for editing scenarios)
            this.extractBookingLocationId();
        });

        // Set up listener for pickup time changes
        this.addForm.get('pickupTime')?.valueChanges.subscribe(value => {
            if (value) {
                const pickupTime = new Date(value);
                const dropoffTime = new Date(this.addForm.get('dropoffTime')?.value);

                // If dropoff time is less than pickup time, adjust it
                if (dropoffTime && dropoffTime <= pickupTime) {
                    const adjustedDropoffTime = new Date(pickupTime.getTime() + 24 * 60 * 60 * 1000);
                    this.addForm.patchValue({ dropoffTime: this.formatDateToLocalISOString(adjustedDropoffTime) });
                    this.toast.info('Dropoff time adjusted to 24 hours after pickup time.');
                }
            }
        });
    }

    private extractBookingLocationId(): void {
        // Check if we're editing a booking (has an ID) and extract location
        const bookingId = this.addForm.get('id')?.value;

        if (!bookingId) return;

        // Vehicle can come from several places during edit:
        // 1) selectedVehicle (if user selected earlier)
        // 2) a loose value assigned into the form's value (without a FormControl)
        // 3) a control named 'vehicle' (if it exists on some flows)
        const formValue: any = this.addForm.value as any;
        const vehicleFromLooseValue = formValue?.vehicle;
        const vehicleFromControl = this.addForm.get('vehicle')?.value;
        const vehicle: any = this.selectedVehicle || vehicleFromControl || vehicleFromLooseValue;

        // Try to determine a locationId from the available vehicle info
        let newLocationId: number | null = null;
        if (vehicle?.location?.id) {
            newLocationId = vehicle.location.id;
        } else if (Array.isArray(vehicle?.locations) && vehicle.locations.length === 1) {
            // If vehicle has exactly one location, use it
            newLocationId = vehicle.locations[0]?.id ?? null;
        }

        // If still not found, fall back to any existing locationId already present on the form (from prefilled booking)
        if (!newLocationId) {
            const existing = this.addForm.get('locationId')?.value ?? (this.addForm.value as any)?.locationId;
            if (existing) {
                newLocationId = existing;
            }
        }

        if (newLocationId) {
            // Only update if location has changed to avoid unnecessary reloads
            if (this.bookingLocationId !== newLocationId) {
                this.bookingLocationId = newLocationId;
                console.log('Extracted location ID from booking:', this.bookingLocationId);

                // Ensure the reactive form carries the locationId so it is sent to the API
                this.addForm.patchValue({ locationId: newLocationId });
                // Ensure validators recalc so submit guard sees it
                this.addForm.get('locationId')?.updateValueAndValidity();

                // When editing, ensure vehicle search uses the booking's actual dates
                const pickup = this.addForm.get('pickupTime')?.value;
                const dropoff = this.addForm.get('dropoffTime')?.value;
                if (pickup) {
                    this.queryPickup.set(new Date(pickup).toISOString());
                }
                if (dropoff) {
                    this.queryDropOff.set(new Date(dropoff).toISOString());
                }

                // Reload vehicles when location or relevant dates change
                this.vehicles.reload();
            }
        }
    }

    formatDateToLocalISOString(date: Date): string {
        const pad = (n: number) => n < 10 ? '0' + n : n;
        return date.getFullYear() + '-' +
            pad(date.getMonth() + 1) + '-' +
            pad(date.getDate()) + 'T' +
            pad(date.getHours()) + ':' +
            pad(date.getMinutes());
    }

    queryPickup = signal((new Date(this.addForm.get('pickupTime')?.value)).toISOString());
    queryDropOff = signal(new Date(this.addForm.get('dropoffTime')?.value).toISOString());

    vehicles = resource<Vehicle[], { queryPickup: string, queryDropOff: string }>({
        request: () => ({ queryPickup: this.queryPickup(), queryDropOff: this.queryDropOff() }),
        loader: async ({ request, abortSignal }) => {
            let data: any;
            if (this.userType === 'admin') {
                // Admin users can see vehicles from all agencies
                // Use location from booking if available, otherwise default to 1
                const locationId = this.bookingLocationId || 1;
                data = await this.assetService.getAdminAvailableVehicles(request.queryPickup, request.queryDropOff, "", 0, 200, locationId).toPromise();
            } else {
                // Agency users see only their own vehicles
                data = await this.assetService.getAgencyAvailableVehicles(this.agencyId, request.queryPickup, request.queryDropOff, "", 0, 200).toPromise();
            }
            return data.content;
        }
    });

    onAddonSelectionChanged(): void {
        this.addForm.markAsDirty();
    }

    onDiscountChanged(): void {
        this.addForm.markAsDirty();
    }

    onVehicleSelect(selected: Vehicle): void {
        // debugger;
        this.selectedVehicle = selected;
        this.addForm.patchValue({ vehicleId: selected.id });

        // Populate available locations from the selected vehicle
        if (selected.locations && selected.locations.length > 0) {
            this.availableLocations = Array.from(selected.locations);

            // Update location field validation based on number of locations
            const locationControl = this.addForm.get('locationId');
            if (this.availableLocations.length === 1) {
                // Auto-select the only available location and remove required validation
                this.addForm.patchValue({ locationId: this.availableLocations[0].id });
                locationControl?.clearValidators();
            } else {
                // Multiple locations available, make selection required
                this.addForm.patchValue({ locationId: null });
                locationControl?.setValidators([Validators.required]);
            }
            locationControl?.updateValueAndValidity();
        } else {
            this.availableLocations = [];
            this.addForm.patchValue({ locationId: null });
            // Clear validators if no locations available
            const locationControl = this.addForm.get('locationId');
            locationControl?.clearValidators();
            locationControl?.updateValueAndValidity();
        }

        // If vehicle addons are available as a Set, convert them to an Array.
        if (selected.vehicleAddons) {
            this.availableAddons = Array.from(selected.vehicleAddons).map(addon => ({ ...addon, formattedPrice: this.currencyService.formatCurrencyIntl(addon.price, this.baseCurrency) }));

            // Reset FormArray for addons.
            const addonsFormArray = this.addForm.get('addons') as FormArray;
            addonsFormArray.clear();
            // Create a checkbox control for each addon.
            this.availableAddons.forEach(() => {
                addonsFormArray.push(new FormControl(false));
            });
        }
    }


    getCurrentDateTimeLocal(): string {
        const now = new Date();
        now.setSeconds(0, 0); // Reset seconds and milliseconds
        return this.formatDateToLocalISOString(now);
    }

    getMinDropoffTime(): string {
        const pickupTime = this.addForm.get('pickupTime')?.value;
        if (!pickupTime) return this.getCurrentDateTimeLocal();

        // Return next day of pickup time
        const minDropoff = new Date(pickupTime);
        minDropoff.setDate(minDropoff.getDate() + 1);
        return this.formatDateToLocalISOString(minDropoff);
    }

    validatePickupTime(): void {
        const pickupTime = new Date(this.addForm.get('pickupTime')?.value);
        const dropoffTime = new Date(this.addForm.get('dropoffTime')?.value);
        const currentTime = new Date();

        // Ensure pickup time is not in the past
        if (pickupTime < currentTime) {
            this.addForm.patchValue({
                pickupTime: this.getCurrentDateTimeLocal()
            });
            this.toast.warning('Pickup time cannot be in the past');
            return;
        }

        // Check if pickup and dropoff are on the same day or if dropoff is before pickup
        if (this.isSameDay(pickupTime, dropoffTime) || pickupTime >= dropoffTime) {
            const newDropoffTime = new Date(pickupTime);
            newDropoffTime.setDate(newDropoffTime.getDate() + 1); // Set to next day
            this.addForm.patchValue({
                dropoffTime: this.formatDateToLocalISOString(newDropoffTime)
            });
            this.toast.info('Drop-off time automatically adjusted to next day');
        }

        this.validateInput();
    }

    // Helper method to check if two dates are on the same day
    private isSameDay(date1: Date, date2: Date): boolean {
        return date1.getFullYear() === date2.getFullYear() &&
            date1.getMonth() === date2.getMonth() &&
            date1.getDate() === date2.getDate();
    }

    validateDropoffTime(): void {
        const pickupTime = new Date(this.addForm.get('pickupTime')?.value);
        const dropoffTime = new Date(this.addForm.get('dropoffTime')?.value);

        // Check if pickup and dropoff are on the same day or if dropoff is before pickup
        if (this.isSameDay(pickupTime, dropoffTime) || dropoffTime <= pickupTime) {
            const newDropoffTime = new Date(pickupTime);
            newDropoffTime.setDate(newDropoffTime.getDate() + 1); // Set to next day
            this.addForm.patchValue({
                dropoffTime: this.formatDateToLocalISOString(newDropoffTime)
            });
            this.toast.warning('Drop-off must be at least one day after pickup');
        }

        this.validateInput();
    }

    validateInput() {
        const pickupTime = new Date(this.addForm.get('pickupTime')?.value);
        const dropoffTime = new Date(this.addForm.get('dropoffTime')?.value);
        const currentTime = new Date();

        // Check if pickup time is before current time
        if (pickupTime && pickupTime < currentTime) {
            this.addForm.patchValue({ pickupTime: this.getCurrentDateTimeLocal() });
            this.toast.warning('Pickup time cannot be in the past. Adjusted to current time.');
            pickupTime.setTime(currentTime.getTime());
        }

        // Check if dropoff time is before or equal to pickup time
        if (pickupTime && dropoffTime && dropoffTime <= pickupTime) {
            const adjustedDropoffTime = new Date(pickupTime.getTime() + 24 * 60 * 60 * 1000);
            this.addForm.patchValue({ dropoffTime: this.formatDateToLocalISOString(adjustedDropoffTime) });
            this.toast.info('Dropoff time adjusted to 24 hours after pickup time.');
            this.vehicles.reload();
        }

        this.queryPickup.set(pickupTime.toISOString());
        this.queryDropOff.set(dropoffTime.toISOString());
        this.vehicles.reload();
    }




    createBooking(form: FormGroup): void {
        // Additional validation for location selection
        // Allow edit submissions to use the extracted bookingLocationId fallback
        const effectiveLocationId = form.value.locationId ?? this.bookingLocationId;
        if (!effectiveLocationId) {
            this.toast.warning('Please select a pickup location');
            return;
        }

        if (form.valid || form.value.id != null) {
            const formValue = form.value;

            // Convert datetime-local fields to ISO format
            const pickupTimeISO = formValue.pickupTime ? formValue.pickupTime : null;
            const dropoffTimeISO = formValue.dropoffTime ? formValue.dropoffTime : null;

            // Map the addon checkboxes to a list of integer addon ids
            const addonSelection: number[] = (this.addForm.get('addons') as FormArray).controls
                .map((ctrl, i) => (ctrl.value ? Number(this.availableAddons[i].id) : null))
                .filter((id): id is number => id !== null);

            // Set source as null for internal bookings created by the agency
            const source = null;

            const bookingData = {
                ...formValue,
                start: pickupTimeISO,
                end: dropoffTimeISO,
                vehicleAddonsIds: addonSelection,
                vehicle: null,
                // Ensure we send a locationId even if not reselected during edit
                locationId: effectiveLocationId,
                source: source
            };

            this.bookingDetails = bookingData;

            console.log("++++ Booking Data: ", bookingData);

            // Create a booking
            if (form.value.id == null) this.bookingService.createBooking(bookingData).subscribe(
                data => {
                    this.createdBooking = data;
                    this.bookingDetails = data;
                    this.bookingSubmitted = true;
                    this.toast.success('Booking created successfully');

                    // Done creating a booking
                    const refresh = this.refreshBookings()
                    refresh()
                }
            );
            // Update a booking
            else this.bookingService.updateBooking(bookingData).subscribe(
                data => {
                    this.createdBooking = data;
                    this.bookingDetails = data;
                    this.bookingSubmitted = true;
                    this.toast.success('Booking updated successfully');

                    // Done editing a booking
                    const refresh = this.refreshBookings()
                    refresh()
                }
            );

        } else {
            console.log("++++ Errors: ", this.addForm.errors)
            this.toast.warning('Please fill in all required fields');
        }
    }

    closeBookingModal(): void {
        this.bookingSubmitted = false;
    }

    getTotalAmount(): number {
        const pickupTime = this.addForm.get('pickupTime') ? (new Date(this.addForm.get('pickupTime')?.value)) : null;
        const dropoffTime = this.addForm.get('dropoffTime') ? (new Date(this.addForm.get('dropoffTime')?.value)) : null;
        const vehicle = this.selectedVehicle;
        const vehicleAddonsIds: number[] = (this.addForm.get('addons') as FormArray).controls
            .map((ctrl, i) => (ctrl.value ? Number(this.availableAddons[i].id) : null))
            .filter((id): id is number => id !== null);

        if (!pickupTime || !dropoffTime || !vehicle) {
            return 0;
        }

        return this.calculateTotalAmount(pickupTime, dropoffTime, vehicle, vehicleAddonsIds);
    }

    getAfterDiscountAmount(): number {
        const totalAmount = this.getTotalAmount();
        const discount = this.addForm.get('discount')?.value ?? 0;
        return totalAmount - discount;
    }

    calculateTotalAmount(startDate: Date, endDate: Date, vehicle: Vehicle, addonSelection: number[]): number {
        const oneDay = 24 * 60 * 60 * 1000; // milliseconds in a day
        const oneHour = 60 * 60 * 1000; // milliseconds in an hour
        let totalAmount: number = 0;

        // Calculate days based on calendar days with 1 hour grace period
        let daysBooked = Math.ceil(((endDate.getTime() - oneHour) - startDate.getTime()) / oneDay);


        // Calculate rate for each day
        for (let i = 0; i < daysBooked; i++) {
            const currentDate = new Date(startDate.getTime() + i * oneDay);
            const dayOfWeek = currentDate.getDay();

            // Determine the rate based on the day of the week
            let rate: number = 0;

            let arrrr = Array.from(vehicle.vehicleRates);
            if (arrrr.length == 0) break;
            const weekdayRate = arrrr.find(rate => rate.weekDay.toString() == "MTF").rate;
            const sunRate = arrrr.find(rate => rate.weekDay.toString() == "SUN").rate;
            const satRate = arrrr.find(rate => rate.weekDay.toString() == "SAT").rate;

            if (dayOfWeek === 0) {
                rate = sunRate;
            } else if (dayOfWeek === 6) {
                rate = satRate;
            } else {
                rate = weekdayRate;
            }

            totalAmount += rate;
        }

        // Calculate the total addon price
        const addonPrice: number = addonSelection.reduce((sum, addonId) => {
            const addon = this.availableAddons.find(a => a.id === addonId);
            return sum + (addon ? addon.price : 0);
        }, 0);

        totalAmount += addonPrice * daysBooked;

        return totalAmount;
    }
}
