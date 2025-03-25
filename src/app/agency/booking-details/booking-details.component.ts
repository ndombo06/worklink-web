import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { RentalCardComponent } from "./rental-card/rental-card.component";

@Component({
    selector: 'app-view-booking',
    templateUrl: './booking-details.component.html',
    styleUrls: ['./booking-details.component.css'],
    imports: [RouterModule, RentalCardComponent]
})
export class BookingDetailsComponent implements OnInit {
    bookingDetails: any;
    clientId: string;
    bookingId: string;

    constructor(
        private route: ActivatedRoute,
    ) { }

    ngOnInit() {
        this.clientId = this.route.snapshot.paramMap.get('clientId');
        this.bookingId = this.route.snapshot.paramMap.get('bookingId');
    }
}
