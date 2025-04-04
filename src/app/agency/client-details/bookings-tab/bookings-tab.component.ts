import { Component, computed, effect, inject, input, resource, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { VehicleBookingService } from 'src/app/shared/services/vehicle-booking.service';
import { lastValueFrom } from 'rxjs';

interface Booking {
    id: number;
    date: string
    vehicle: string;
    regNo: string;
    daysHired: number;
    amount: number
}

@Component({
    selector: 'app-bookings-tab',
    templateUrl: './bookings-tab.component.html',
    standalone: true,
    imports: [CommonModule, RouterModule]
})
export class BookingsTabComponent {
    vehicleBookingService = inject(VehicleBookingService)

    clientId = input<string>()
    page = signal(0)
    pageSize = signal(10)

    params = computed(() => ({
        page: this.page(),
        pageSize: this.pageSize(),
        clientId: this.clientId()
    }))

    bookingsResource = resource({
        request: this.params,
        loader: ({ request: { clientId, page, pageSize } }) => {
            return lastValueFrom(this.vehicleBookingService.getClientBookings(clientId, page, pageSize))
        }
    })

    bookings = this.bookingsResource.value
    loading = this.bookingsResource.isLoading
    error = this.bookingsResource.error

    constructor() {
        effect(() => {
            if (this.error()) {
                console.log(this.error())
            }
        })
    }

    nextPage() {
        const currentBookings = this.bookings();
        if (currentBookings && !currentBookings.last) {
            this.page.update(page => page + 1);
        }
    }

    previousPage() {
        const currentBookings = this.bookings();
        if (currentBookings && !currentBookings.first && this.page() > 0) {
            this.page.update(page => page - 1);
        }
    }

    calculateDaysHired(booking) {
        return booking.invoices[0].invoiceItemResult.filter(item => item.description.includes("Car rental for")).length
    }
}
