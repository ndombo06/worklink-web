import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { RentalCardComponent } from "./rental-card/rental-card.component";
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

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

    // New properties
    rentalFee: number = 80;
    depositAmount: number = 200;
    hirerRating: number = 4.5;
    vehicleRating: number = 4.0;

    constructor(
        private route: ActivatedRoute,
        private modalService: NgbModal
    ) { }

    ngOnInit() {
        this.clientId = this.route.snapshot.paramMap.get('clientId');
        this.bookingId = this.route.snapshot.paramMap.get('bookingId');
    }

    openHirerRatingModal(modal: any) {
        this.modalService.open(modal, {
            centered: true,
            backdrop: 'static',
            keyboard: false
        });
    }

    openVehicleRatingModal(modal: any) {
        this.modalService.open(modal, {
            centered: true,
            backdrop: 'static',
            keyboard: false
        });
    }

    openConditionReportModal(modal: any) {
        this.modalService.open(modal, {
            centered: true,
            backdrop: 'static',
            keyboard: false
        });
    }

    openInvoiceModal(modal: any) {
        this.modalService.open(modal, {
            centered: true,
            backdrop: 'static',
            keyboard: false
        });
    }
}
