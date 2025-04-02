import { DatePipe } from "@angular/common";
import { Component, computed, input } from "@angular/core";

@Component({
    selector: "app-rental-card",
    templateUrl: "./rental-card.component.html",
    styleUrls: ["./rental-card.component.css"],
    imports: [DatePipe],
    standalone: true
})
export class RentalCardComponent {
    booking = input<any>()
    rate = computed(() => {
        return this.booking().vehicle.vehicleRates.find(rate => rate.weekDay === "MTF").rate
    })
}
