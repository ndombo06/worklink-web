import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { RentalCardComponent } from "./rental-card/rental-card.component";
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CompleteComponent } from '../vehicle-bookings/vehicle-bookings-list/components/complete-modal/complete.component';
import { AgencyBookingsModule } from '../vehicle-bookings/jobs.module';

const booking = {
    "id": 375,
    "invoices": [
        {
            "id": 388,
            "agencyId": 1,
            "invoiceType": "CLIENT",
            "clientId": 45,
            "payeeId": null,
            "workerId": null,
            "vehicleBookingId": 375,
            "workerName": null,
            "clientName": "Nyasha Chiroro",
            "client": {
                "id": 45,
                "name": "Nyasha Chiroro",
                "sbsCode": null,
                "purchaseOrder": null,
                "telephone": "0785015651",
                "address": null,
                "email": "nyashachiroro28@gmail.com",
                "billingEmail": "nyashachiroro28@gmail.com",
                "logo": null,
                "totalBooking": 123,
                "agencyId": null,
                "administratorCreateDto": null,
                "serviceId": null,
                "clientDocs": []
            },
            "agencyName": "Agency ",
            "totalAmount": 200.00,
            "subTotalAmount": 200.00,
            "discount": 0.00,
            "description": null,
            "invoiceStatus": "UNPAID",
            "vatAmount": 0,
            "vatPercentage": null,
            "invoiceDate": "2025-03-18",
            "dueDate": "2025-03-16",
            "published": null,
            "invoiceItemResult": [
                {
                    "id": 1098,
                    "shiftId": null,
                    "trainingId": null,
                    "dayOfTheWeek": null,
                    "startTime": null,
                    "endTime": null,
                    "startDate": null,
                    "endDate": null,
                    "assignmentCode": null,
                    "client": null,
                    "clientId": null,
                    "numberOfHoursWorked": 0.0,
                    "rate": 200.00,
                    "total": 200.00,
                    "directorate": null,
                    "worker": null,
                    "shiftType": null,
                    "description": "Car rental for TUESDAY Chiron"
                }
            ],
            "paymentRef": null,
            "payments": [],
            "redirectUrl": null,
            "clientSecret": null
        }
    ],
    "firstname": "Nyasha",
    "surname": "Chiroro",
    "phone": "0785015651",
    "vehicleId": null,
    "byAgency": true,
    "skipEmails": false,
    "paidAmount": 0.0,
    "paymentRedirectUrl": null,
    "cancelReason": null,
    "fullPayment": false,
    "vehicle": {
        "id": 37,
        "name": "Bugatti",
        "notes": "",
        "regno": "aoa1212",
        "description": null,
        "status": "EDITED",
        "location": {
            "version": 0,
            "createdDate": null,
            "lastModifiedDate": null,
            "id": 1,
            "city": "Harare",
            "cityAscii": null,
            "lng": null,
            "lat": null,
            "country": "Zimbabwe",
            "iso3": null,
            "iso2": null,
            "capital": null,
            "adminName": null,
            "timeZone": "America/New_York",
            "timeZoneId": "America/New_York"
        },
        "type": "SPECIAL",
        "agency": {
            "version": 0,
            "createdDate": "2025-03-25T13:16:49Z",
            "lastModifiedDate": "2025-03-25",
            "id": 1,
            "name": "Agency ",
            "corrupted": null,
            "isTrainer": false,
            "isTransporter": false,
            "telephone": null,
            "email": null,
            "address": null,
            "bankDetails": null,
            "logo": "https://storage.googleapis.com/download/storage/v1/b/worklink/o/worklink%2FcAN96SGN.jpg?generation=1739255045062090&alt=media",
            "billingEmail": null,
            "status": null,
            "agencyType": null,
            "deputyToken": null,
            "deputyEnabled": false,
            "deputyUrl": null,
            "refPrefix": null,
            "service": null,
            "transporter": false
        },
        "model": "Chiron",
        "color": "blue",
        "mainPhoto": "https://storage.googleapis.com/download/storage/v1/b/worklink/o/worklink%2Fagency%2F1%2Fvehicle%2Fdocs%2Fcompressed_Bugatti_Chiron_1.jpg-7VcSYTYq.jpg?generation=1737592784888254&alt=media",
        "depositAmt": 500.0,
        "airConditioning": true,
        "engineNumber": "aoa1212",
        "engineSize": "8.0L W16",
        "trackerId": "aoa1212",
        "contactPerson": "Agency ",
        "contactPhone": "0774483751",
        "contactAddress": "00263, 2670 Mainway Meadows, Waterfalls, Harare, null",
        "documents": [],
        "inventory": [
            {
                "version": 0,
                "createdDate": "2025-02-11T10:05:18Z",
                "lastModifiedDate": "2025-02-11",
                "id": 58,
                "dateInstalled": "2025-02-12",
                "nextCheckDate": "2025-04-11",
                "name": "High Visibility Vest",
                "description": null,
                "photoUrl1": null,
                "photoUrl2": null,
                "photoUrl3": null,
                "photoUrl4": null,
                "price": null,
                "vehicleId": null
            },
            {
                "version": 0,
                "createdDate": "2025-02-11T10:01:38Z",
                "lastModifiedDate": "2025-02-11",
                "id": 56,
                "dateInstalled": "2025-02-11",
                "nextCheckDate": null,
                "name": "Chauffeur",
                "description": "Experienced driver",
                "photoUrl1": null,
                "photoUrl2": null,
                "photoUrl3": null,
                "photoUrl4": null,
                "price": 20.0,
                "vehicleId": null
            },
            {
                "version": 0,
                "createdDate": "2025-02-11T10:01:05Z",
                "lastModifiedDate": "2025-02-11",
                "id": 55,
                "dateInstalled": "2025-02-11",
                "nextCheckDate": null,
                "name": "Cooler box",
                "description": "Cooler box for drinks",
                "photoUrl1": null,
                "photoUrl2": null,
                "photoUrl3": null,
                "photoUrl4": null,
                "price": 1.0,
                "vehicleId": null
            }
        ],
        "photos": [
            {
                "version": 0,
                "createdDate": "2025-01-23T00:39:45Z",
                "lastModifiedDate": "2025-01-23",
                "id": 34,
                "url": "https://storage.googleapis.com/download/storage/v1/b/worklink/o/worklink%2Fagency%2F1%2Fvehicle%2Fdocs%2Fcompressed_Bugatti_Chiron_1.jpg-7VcSYTYq.jpg?generation=1737592784888254&alt=media"
            }
        ],
        "mileage": 200.0,
        "vehicleAddons": [
            {
                "version": 0,
                "createdDate": "2025-02-11T10:01:38Z",
                "lastModifiedDate": "2025-02-11",
                "id": 56,
                "dateInstalled": "2025-02-11",
                "nextCheckDate": null,
                "name": "Chauffeur",
                "description": "Experienced driver",
                "photoUrl1": null,
                "photoUrl2": null,
                "photoUrl3": null,
                "photoUrl4": null,
                "price": 20.0,
                "vehicleId": null
            },
            {
                "version": 0,
                "createdDate": "2025-02-11T10:01:05Z",
                "lastModifiedDate": "2025-02-11",
                "id": 55,
                "dateInstalled": "2025-02-11",
                "nextCheckDate": null,
                "name": "Cooler box",
                "description": "Cooler box for drinks",
                "photoUrl1": null,
                "photoUrl2": null,
                "photoUrl3": null,
                "photoUrl4": null,
                "price": 1.0,
                "vehicleId": null
            }
        ],
        "doors": 2,
        "seats": 2,
        "maxAge": null,
        "minAge": null,
        "hourlyRate": null,
        "mileageRate": null,
        "jobCount": 2,
        "maxDailyMileage": 200.0,
        "excessMileageRate": 300.0,
        "forRental": false,
        "vehicleRates": [
            {
                "version": 0,
                "createdDate": "2025-01-23T00:39:04Z",
                "lastModifiedDate": "2025-01-23",
                "id": 203,
                "rate": 400.0,
                "weekDay": "SAT"
            },
            {
                "version": 0,
                "createdDate": "2025-01-23T00:39:04Z",
                "lastModifiedDate": "2025-01-23",
                "id": 202,
                "rate": 200.0,
                "weekDay": "MTF"
            },
            {
                "version": 0,
                "createdDate": "2025-01-23T00:39:04Z",
                "lastModifiedDate": "2025-01-23",
                "id": 201,
                "rate": 300.0,
                "weekDay": "SUN"
            }
        ],
        "fuelType": "PETROL",
        "transmissionType": "AUTO",
        "capacity": null,
        "ratings": [],
        "rating": null,
        "vehicleAvailabilities": []
    },
    "rating": null,
    "promoCode": null,
    "vehicleAddons": [],
    "vehicleAddonsIds": [],
    "checkoutItems": "High Visibility Vest, Chauffeur, Cooler box",
    "returnItems": null,
    "gatewayType": null,
    "fuelOut": 0,
    "fuelIn": 0,
    "mileageOut": 0,
    "mileageIn": 200,
    "damageImage": "https://storage.googleapis.com/download/storage/v1/b/worklink/o/worklink%2FZQkIn2gG.jpg?generation=1742306835115144&alt=media",
    "damageImageIn": "https://storage.googleapis.com/download/storage/v1/b/worklink/o/worklink%2FeLuhNp18.jpg?generation=1742306882163447&alt=media",
    "signatureOutDate": "2025-03-18T10:07",
    "signatureInDate": "2025-03-18T10:08",
    "signatureOut": "https://storage.googleapis.com/download/storage/v1/b/worklink/o/worklink%2Fl3xyDfWt.jpg?generation=1742306823036716&alt=media",
    "signatureOutName": "Nyasha Chiroro",
    "signatureIn": "https://storage.googleapis.com/download/storage/v1/b/worklink/o/worklink%2FkKFlpQx4.jpg?generation=1742306872406136&alt=media",
    "signatureInName": "Dennis Chiroro",
    "damageInfoOut": [],
    "damageInfoIn": [],
    "extraCharges": [],
    "damagePhotos": [],
    "client": {
        "id": 45,
        "name": "Nyasha Chiroro",
        "sbsCode": null,
        "purchaseOrder": null,
        "telephone": "0785015651",
        "address": null,
        "email": "nyashachiroro28@gmail.com",
        "billingEmail": "nyashachiroro28@gmail.com",
        "logo": null,
        "totalBooking": 123,
        "agencyId": null,
        "administratorCreateDto": null,
        "serviceId": null,
        "clientDocs": []
    },
    "clientId": null,
    "email": "nyashachiroro28@gmail.com",
    "location": {
        "version": 0,
        "createdDate": null,
        "lastModifiedDate": null,
        "id": 1,
        "city": "Harare",
        "cityAscii": null,
        "lng": null,
        "lat": null,
        "country": "Zimbabwe",
        "iso3": null,
        "iso2": null,
        "capital": null,
        "adminName": null,
        "timeZone": "America/New_York",
        "timeZoneId": "America/New_York"
    },
    "discount": null,
    "status": "COMPLETE",
    "end": "2025-03-19T09:40",
    "start": "2025-03-18T09:40"
}

@Component({
    selector: 'app-view-booking',
    templateUrl: './booking-details.component.html',
    styleUrls: ['./booking-details.component.css'],
    imports: [RouterModule, RentalCardComponent, AgencyBookingsModule],
    standalone: true
})
export class BookingDetailsComponent implements OnInit {
    bookingDetails: any = booking;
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
