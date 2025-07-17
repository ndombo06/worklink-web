import { DatePipe } from "@angular/common";
import { Component, computed, input } from "@angular/core";
import { PipesModule } from "src/app/shared/pipes.module";

@Component({
    selector: "app-rental-card",
    templateUrl: "./rental-card.component.html",
    styleUrls: ["./rental-card.component.css"],
    imports: [DatePipe, PipesModule],
    standalone: true,
})
export class RentalCardComponent {
    booking = input<any>();
    rate = computed(() => {
        return this.booking().vehicle.vehicleRates.find((rate) => rate.weekDay === "MTF").rate;
    });
}
