import { Component, computed, effect, inject, input, resource, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";
import { VehicleBookingService } from "src/app/shared/services/vehicle-booking.service";
import { lastValueFrom } from "rxjs";
import { StorageService } from "src/app/shared/services/storage.service";
import { PipesModule } from "src/app/shared/pipes.module";
import { CurrencyResolutionService } from "src/app/shared/services/currency-resolution.service";

interface Booking {
    id: number;
    date: string;
    vehicle: string;
    regNo: string;
    daysHired: number;
    amount: number;
}

@Component({
    selector: "app-bookings-tab",
    templateUrl: "./bookings-tab.component.html",
    standalone: true,
    imports: [CommonModule, RouterModule, PipesModule],
})
export class BookingsTabComponent {
    vehicleBookingService = inject(VehicleBookingService);
    storageService = inject(StorageService);
    currencyResolutionService = inject(CurrencyResolutionService);

    clientId = input<string>();
    page = signal(0);
    pageSize = signal(10);

    params = computed(() => ({
        page: this.page(),
        pageSize: this.pageSize(),
        clientId: this.clientId(),
        agencyId: this.storageService.decrypt(localStorage.getItem("agentId")),
    }));

    bookingsResource = resource({
        request: this.params,
        loader: ({ request: { clientId, agencyId, page, pageSize } }) => {
            return lastValueFrom(
                this.vehicleBookingService.getClientBookings(clientId, agencyId, page, pageSize),
            );
        },
    });

    bookings = this.bookingsResource.value;
    loading = this.bookingsResource.isLoading;
    error = this.bookingsResource.error;

    constructor() {
        effect(() => {
            if (this.error()) {
                console.log(this.error());
            }
        });
    }


    getHeaderCurrency(formatted = true, dataItem?: any) {
        return this.currencyResolutionService.getHeaderCurrency(formatted, dataItem);
    }

    nextPage() {
        const currentBookings = this.bookings();
        if (currentBookings && !currentBookings.last) {
            this.page.update((page) => page + 1);
        }
    }

    previousPage() {
        const currentBookings = this.bookings();
        if (currentBookings && !currentBookings.first && this.page() > 0) {
            this.page.update((page) => page - 1);
        }
    }

    calculateDaysHired(booking) {
        return booking.invoices[0]?.invoiceItemResult.filter((item) =>
            item.description.includes("Car rental for"),
        ).length;
    }
}
