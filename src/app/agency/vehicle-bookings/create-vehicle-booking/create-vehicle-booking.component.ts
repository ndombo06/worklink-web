import { Component, Input, OnChanges, OnInit, resource, signal } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { VehicleBookingResponse } from 'src/app/shared/models/VehicleBookingResponse';
import { Vehicle, WeekDay } from 'src/app/shared/models/VehicleResponse';
import { AssetService } from 'src/app/shared/services/asset.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { VehicleBookingService } from 'src/app/shared/services/vehicle-booking.service';

@Component({
    selector: 'app-create-vehicle-booking',
    templateUrl: './create-vehicle-booking.component.html',
    standalone: false
})
export class CreateVehicleBookingComponent implements OnChanges {

    @Input('addForm') addForm: FormGroup = this.fb.group({
        firstname: [''],
        id: [''],
        surname: [''],
        email: [''],
        phone: [''],
        vehicleId: [''],
        dropoffTime: [this.formatDateToLocalISOString(new Date(new Date().setDate(new Date().getDate() + 1)))],
        pickupTime: [this.formatDateToLocalISOString(new Date())],

        discount: [0],
        addons: this.fb.array([]),
        acceptTerms: [false]
    });


    selectedVehicle: Vehicle;
    bookingSubmitted: boolean = false;
    bookingDetails: any = {};
    availableAddons: any[] = [];
    createdBooking: VehicleBookingResponse;
    agencyId: any;
    total = signal(0)
    subTotal = signal(0)

    formatter = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    });


    constructor(
        private fb: FormBuilder,
        private assetService: AssetService,
        private bookingService: VehicleBookingService,
        private storageService: StorageService,
        private toast: ToastrService
    ) {
        this.agencyId = this.storageService.decrypt(localStorage.getItem('agentId'));
    }
    ngOnChanges(): void {
        // this.addForm.valueChanges.subscribe(values => {
        //     if (this.selectedVehicle) {
        //         this.total.set(this.getTotalAmount());
        //         this.subTotal.set(this.getAfterDiscountAmount());
        //     }
        // });

        console.log(this.addForm.value);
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
            const data = await this.assetService.getAgencyAvailableVehicles(this.agencyId, request.queryPickup, request.queryDropOff, "", 0, 200).toPromise();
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
        // If vehicle addons are available as a Set, convert them to an Array.
        if (selected.vehicleAddons) {
            this.availableAddons = Array.from(selected.vehicleAddons).map(addon => ({ ...addon, formattedPrice: this.formatter.format(addon.price) }));

            // Reset FormArray for addons.
            const addonsFormArray = this.addForm.get('addons') as FormArray;
            addonsFormArray.clear();
            // Create a checkbox control for each addon.
            this.availableAddons.forEach(() => {
                addonsFormArray.push(new FormControl(false));
            });
        }
    }


    validateInput() {
        const pickupTime = new Date(this.addForm.get('pickupTime')?.value);
        const dropoffTime = new Date(this.addForm.get('dropoffTime')?.value);

        if (pickupTime && dropoffTime && dropoffTime <= pickupTime) {
            const adjustedDropoffTime = new Date(pickupTime.getTime() + 24 * 60 * 60 * 1000);
            this.addForm.patchValue({ dropoffTime: this.formatDateToLocalISOString(adjustedDropoffTime) });
            this.toast.info('Dropoff time adjusted to 24 hours after pickup time.');
            this.vehicles.reload();
        }
    }




    createBooking(form: FormGroup): void {
        if (form.valid || form.value.id !=null) {
            const formValue = form.value;

            // Convert datetime-local fields to ISO format
            const pickupTimeISO = formValue.pickupTime ? new Date(formValue.pickupTime).toISOString() : null;
            const dropoffTimeISO = formValue.dropoffTime ? new Date(formValue.dropoffTime).toISOString() : null;

            // Map the addon checkboxes to a list of integer addon ids
            const addonSelection: number[] = (this.addForm.get('addons') as FormArray).controls
                .map((ctrl, i) => (ctrl.value ? Number(this.availableAddons[i].id) : null))
                .filter((id): id is number => id !== null);

            const bookingData = {
                ...formValue,
                start: pickupTimeISO,
                end: dropoffTimeISO,
                vehicleAddonsIds: addonSelection,
                vehicle: null,
            };

            this.bookingDetails = bookingData;

            console.log(bookingData);

            if(form.value.id==null)this.bookingService.createBooking(bookingData).subscribe(
                data => {
                    this.createdBooking = data;
                    this.bookingDetails = data;
                    this.bookingSubmitted = true;
                    this.toast.success('Booking created successfully');
                }
            );
            else this.bookingService.updateBooking(bookingData).subscribe(
                data => {
                    this.createdBooking = data;
                    this.bookingDetails = data;
                    this.bookingSubmitted = true;
                    this.toast.success('Booking updated successfully');
                }
            );

        }else{
          this.toast.error('Please fill in all required fields');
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
        let daysBooked = 0;

        // First, get the dates without time component to check if same calendar day
        const startDay = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
        const endDay = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());

        // Check if it's same day return
        if (startDay.getTime() === endDay.getTime()) {
            daysBooked = 1; // Same day return is one day
        } else {
            // For different days, we need to check the grace period
            // Get the reference return time (8:00 AM on the return day)
            const graceReturnTime = new Date(endDay);
            graceReturnTime.setHours(8, 0, 0, 0);

            // If returned within grace period (before 9:00 AM), don't count the last day
            if (endDate.getTime() <= (graceReturnTime.getTime() + oneHour)) {
                // Calculate full days between start and end, not including return day
                daysBooked = Math.floor((endDay.getTime() - startDay.getTime()) / oneDay);
            } else {
                // If returned after grace period, count the full days including return day
                daysBooked = Math.floor((endDay.getTime() - startDay.getTime()) / oneDay) + 1;
            }
        }

        console.log("++++ Days Booked: ", daysBooked);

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
