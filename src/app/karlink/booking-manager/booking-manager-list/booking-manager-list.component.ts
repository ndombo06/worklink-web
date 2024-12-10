import { Component, OnInit, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-booking-manager-list',
  templateUrl: './booking-manager-list.component.html',
  styleUrls: ['./booking-manager-list.component.css'],
  encapsulation: ViewEncapsulation.ShadowDom // Completely isolate styles

})
export class BookingManagerListComponent implements OnInit {
  bookings = [
    { id: '001', date: '1 Oct 2024', vehicle: 'Nissan Patrol', regNumber: 'ACX-7980', daysHired: 2, amount: '$80' },
    { id: '002', date: '1 Oct 2024', vehicle: 'Honda Jazz', regNumber: 'ABX-8273', daysHired: 3, amount: '$40' },
    { id: '003', date: '2 Oct 2024', vehicle: 'Mercedes Bez C200', regNumber: 'AFA-0786', daysHired: 2, amount: '$55' },
  ];

  filteredBookings = [...this.bookings];
  selectedTab: string = 'completed';
  dateFilter: string = '';
  regNumberFilter: string = '';

  currentPage: number = 1;
  itemsPerPage: number = 3;
  totalPages: number = 1;

  ngOnInit(): void {
    this.calculatePagination();
  }

  selectTab(tab: string): void {
    this.selectedTab = tab;
  }

  applyFilters(): void {
    this.filteredBookings = this.bookings.filter((b) => {
      return (
        (!this.dateFilter || b.date === this.dateFilter) &&
        (!this.regNumberFilter || b.regNumber.includes(this.regNumberFilter))
      );
    });
  }

  viewConditionForm(booking: any): void {
    console.log('View Condition Form for:', booking);
  }

  calculatePagination(): void {
    this.totalPages = Math.ceil(this.bookings.length / this.itemsPerPage);
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }
}
