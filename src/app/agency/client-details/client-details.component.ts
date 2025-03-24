import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BookingsTabComponent } from "./bookings-tab/bookings-tab.component";
import { DocumentsTabComponent } from "./documents-tab/documents-tab.component";
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
    selector: 'app-client-details',
    templateUrl: './client-details.component.html',
    styleUrls: ['./client-details.component.css'],
    standalone: true,
    imports: [CommonModule, BookingsTabComponent, DocumentsTabComponent]
})
export class ClientDetailsComponent implements OnInit {
    clientId: string;
    selectedTab = signal<'BOOKINGS' | 'DOCUMENTS'>('BOOKINGS');
    private modalService = inject(NgbModal);

    constructor(private route: ActivatedRoute) { }

    ngOnInit() {
        this.route.params.subscribe(params => {
            this.clientId = params['id'];
        });
    }

    selectTab(selectedTab: "BOOKINGS" | "DOCUMENTS") {
        this.selectedTab.set(selectedTab);
    }

    openVerifyModal(modal: any): void {
        this.modalService.open(modal, {
            centered: true,
            backdrop: 'static',
            keyboard: false,
        });
    }

    verifyHirer(): void {
        console.log('Hirer verified');
    }
}
