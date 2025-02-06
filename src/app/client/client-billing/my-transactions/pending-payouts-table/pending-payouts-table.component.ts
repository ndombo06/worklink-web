import { Component, inject, signal, TemplateRef } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

interface Payout {
  ref: string;
  date: string;
  bookingsCount: number;
  payOut: number;
}

@Component({
  selector: 'app-pending-payouts-table',
  templateUrl: './pending-payouts-table.component.html',
  standalone: false,
})
export class PendingPayoutsTableComponent {
  modalService = inject(NgbModal);
  selectedPayout = signal<Payout | null>(null);

  payouts: Payout[] = [
    {
      ref: 'PAY-23451',
      date: '2024-03-15',
      bookingsCount: 3,
      payOut: 45000,
    },
    {
      ref: 'PAY-23452',
      date: '2024-03-14',
      bookingsCount: 5,
      payOut: 75000,
    },
    {
      ref: 'PAY-23453',
      date: '2024-03-10',
      bookingsCount: 2,
      payOut: 28000,
    },
    {
      ref: 'PAY-23454',
      date: '2024-03-08',
      bookingsCount: 1,
      payOut: 15000,
    },
    {
      ref: 'PAY-23455',
      date: '2024-03-05',
      bookingsCount: 4,
      payOut: 62000,
    },
  ];

  viewPendingPayoutDetails(
    payout: Payout,
    modalContent: TemplateRef<any>
  ): void {
    this.selectedPayout.set(payout);
    this.modalService.open(modalContent, {
      ariaLabelledBy: 'modal-basic-title',
      backdrop: true,
      centered: true,
    });
  }
}
