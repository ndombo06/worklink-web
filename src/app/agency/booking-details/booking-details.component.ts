import { Component, computed, effect, inject, resource } from "@angular/core";
import { ActivatedRoute, RouterModule } from "@angular/router";
import { RentalCardComponent } from "./rental-card/rental-card.component";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { AgencyBookingsModule } from "../vehicle-bookings/jobs.module";
import { toSignal } from "@angular/core/rxjs-interop";
import { lastValueFrom, map } from "rxjs";
import { VehicleBookingService } from "src/app/shared/services/vehicle-booking.service";
import { CurrencyPipe, DatePipe } from "@angular/common";
import { PipesModule } from "src/app/shared/pipes.module";
import { CurrencyResolutionService } from "src/app/shared/services/currency-resolution.service";

@Component({
    selector: "app-view-booking",
    templateUrl: "./booking-details.component.html",
    styleUrls: ["./booking-details.component.css"],
    imports: [RouterModule, PipesModule, CurrencyPipe, RentalCardComponent, AgencyBookingsModule, DatePipe, PipesModule],
})
export class BookingDetailsComponent {
    route = inject(ActivatedRoute);
    modalService = inject(NgbModal);
    vehicleBookingService = inject(VehicleBookingService);
    currencyResolutionService = inject(CurrencyResolutionService);

    bookingId = toSignal(this.route.params.pipe(map((params) => params["bookingId"])), {
        requireSync: true,
    });
    clientId = toSignal(this.route.params.pipe(map((params) => params["clientId"])), {
        requireSync: true,
    });

    params = computed(() => ({
        bookingId: this.bookingId(),
        clientId: this.clientId(),
    }));

    bookingResource = resource({
        request: this.params,
        loader: ({ request: { bookingId } }) =>
            lastValueFrom(this.vehicleBookingService.getBookingById(bookingId)),
    });

    booking = this.bookingResource.value;
    loading = this.bookingResource.isLoading;
    error = this.bookingResource.error;

    bookingRating = null;
    hirerRating = null;

    constructor() {
        effect(() => {
            if (this.error()) {
                console.error("Error fetching booking: \n", this.error());
            }

            if (this.booking()) {
                this.bookingRating = this.booking()?.ratings?.find((rating) => rating.type === "VEHICLE");

                this.hirerRating = this.booking()?.ratings?.find((rating) => rating.type === "CLIENT");
            }
        });
    }

    getHeaderCurrency(formatted = true) {
        return this.currencyResolutionService.getHeaderCurrency(formatted, this.booking());
    }

    openHirerRatingModal(modal: any) {
        this.modalService.open(modal, {
            centered: true,
        });
    }

    openVehicleRatingModal(modal: any) {
        this.modalService.open(modal, {
            centered: true,
        });
    }

    openConditionReportModal(modal: any) {
        this.modalService.open(modal, {
            centered: true,
        });
    }

    openInvoiceModal(modal: any) {
        this.modalService.open(modal, {
            centered: true,
        });
    }

    getRatingItemDescription(status: string) {
        const ratingStatusDescriptions = {
            PROFESSIONALISM: "Professionalism and helpfulness",
            CONDITION: "Vehicle condition",
            CLEANLINESS: "Vehicle cleanliness",
            PROCESS: "Pick-up and drop-off process",
            COMFORT: "Vehicle comfort",
            TIMELINESS: "Vehicle returned on time",
            REPEAT: "Likelyhood of renting to this hirer again",
        };
        return ratingStatusDescriptions[status];
    }

    getPaidVia(paymentRef: string) {
        if (!paymentRef) {
            return "-";
        }

        const trimmedRef = paymentRef.trim();

        // Check if it's a URL
        try {
            new URL(trimmedRef);

            // It's a URL, check the provider
            if (trimmedRef.includes("paynow")) {
                return "Mobile Money";
            }
            if (trimmedRef.includes("stripe")) {
                return "Card";
            }

            return trimmedRef; // Unknown URL type
        } catch {
            // Not a URL, return the string itself
            return trimmedRef || "-";
        }
    }

    getVehicleBookingDisplayData(booking) {
        const invoice = booking.invoices[0];
        const vehicle = booking.vehicle;
        const createdByProvider = !invoice.invoiceItemResult.find((item) =>
            item.description.includes("3% Booking fee"),
        );

        // 1. invoice items
        const allItems = invoice.invoiceItemResult.filter(
            (item) => !item.description.includes("3% Booking fee"),
        );
        const vehicleBookingItems = allItems.filter((item) =>
            item.description.includes("Car rental for"),
        );
        const totalDaysHired = vehicleBookingItems.length;
        const vehicleAddOnItems = allItems
            .filter((item) => !item.description.includes("Car rental for"))
            .map((item) => {
                return {
                    description: item.description.trim(),
                    units: `x${totalDaysHired} days`,
                    rate: item.rate,
                    total: item.total,
                };
            });

        const reservationFee = {
            description: "Reservation Fee",
            units: null,
            rate: null,
            total: invoice.invoiceItemResult.find((item) => item.description.includes("3% Booking fee"))
                ?.total,
        };

        // 2. totals - subtotal, total, discount, days hired
        const total = invoice.totalAmount;
        const subtotal = invoice.subTotalAmount;
        const discount = invoice.discount || 0;
        const amountDue = total - invoice.payments.reduce((acc, payment) => acc + payment.total, 0);

        // Vehicle booking items need to be reduced to just one item
        const reducedVehicleBookingItem = {
            description: `${vehicle.color} ${vehicle.name} ${vehicle.model}`,
            units: `x${totalDaysHired} days`,
            rate: vehicle.vehicleRates.find((item) => item.weekDay === "MTF").rate,
            total: vehicleBookingItems.reduce((acc, item) => acc + item.total, 0),
        };

        const items = [reducedVehicleBookingItem, ...vehicleAddOnItems];
        if (reservationFee.total) {
            items.push(reservationFee);
        }

        return {
            booking,
            invoice,
            vehicle,
            items,
            totals: {
                total,
                subtotal,
                discount,
                totalDaysHired,
                amountDue,
            },
        };
    }
}
