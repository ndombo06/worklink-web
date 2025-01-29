import { Component, input } from '@angular/core';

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
  selector: 'app-invoice',
  templateUrl: './invoice.component.html',
  standalone: false,
})
export class InvoiceComponent {
  payment = input<Payment>();
}
