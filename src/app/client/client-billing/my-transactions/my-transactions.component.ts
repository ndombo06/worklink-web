import { Component, inject, signal } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-my-transactions',
  templateUrl: './my-transactions.component.html',
  styleUrl: './my-transactions.component.css',
  standalone: false,
})
export class MyTransactionsComponent {
  selectedTab = signal<'DUE' | 'PENDING' | 'PAID'>('DUE');

  selectTab(tab: 'DUE' | 'PENDING' | 'PAID') {
    this.selectedTab.set(tab);
  }
}
