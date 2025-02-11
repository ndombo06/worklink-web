import { Component, inject, signal, TemplateRef } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

export interface Payment {
  id: number;
  date: string;
  vehicle: string;
  regNumber: string;
  dailyRate: number;
  daysHired: number;
  totalCharge: number;
}

@Component({
  selector: 'app-due-payments-table',
  templateUrl: './due-payments-table.component.html',
  standalone: false,
})
export class DuePaymentsTableComponent {
  private modalService = inject(NgbModal);
  selectedPayment = signal<Payment | null>(null);

  payments: Payment[] = [
    {
      id: 1,
      date: '2024-03-15',
      vehicle: 'Toyota Fortuner',
      regNumber: 'KDD 123G',
      dailyRate: 1200,
      daysHired: 3,
      totalCharge: 3600,
    },
    {
      id: 2,
      date: '2024-03-14',
      vehicle: 'VW Polo',
      regNumber: 'KCE 445H',
      dailyRate: 650,
      daysHired: 5,
      totalCharge: 3250,
    },
    {
      id: 3,
      date: '2024-03-10',
      vehicle: 'Ford Ranger',
      regNumber: 'KBZ 789J',
      dailyRate: 900,
      daysHired: 2,
      totalCharge: 1800,
    },
    {
      id: 4,
      date: '2024-03-08',
      vehicle: 'Mercedes C200',
      regNumber: 'KCA 234K',
      dailyRate: 1500,
      daysHired: 1,
      totalCharge: 1500,
    },
    {
      id: 5,
      date: '2024-03-05',
      vehicle: 'BMW X3',
      regNumber: 'KDE 567L',
      dailyRate: 1300,
      daysHired: 4,
      totalCharge: 5200,
    },
  ];

  viewDuePaymentDetails(
    payment: Payment,
    modalContent: TemplateRef<any>
  ): void {
    this.selectedPayment.set(payment);
    this.modalService.open(modalContent, {
      ariaLabelledBy: 'modal-basic-title',
      backdrop: true,
      centered: true,
    });
  }
}
