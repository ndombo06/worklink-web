import { Component, Input, OnChanges, Output, EventEmitter } from '@angular/core';
import { VehicleBookingService } from 'src/app/shared/services/vehicle-booking.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-jobs-table',
  templateUrl: './jobs-table.component.html',
  styleUrls: ['./jobs-table.component.css']
})
export class JobsTableComponent implements OnChanges {
  @Input() agencyFilter: string = '';
  @Input() searchCriteria: string = '';
  @Input() clientFilter: string = '';
  @Input() startDateFilter: string = '';
  @Input() endDateFilter: string = '';
  @Input() transportStatus: string = '';
  @Output() updated = new EventEmitter<boolean>();

  bookings: any[] = [];
  selectedJob: any;

  constructor(
    private bookingService: VehicleBookingService,
    private modalService: NgbModal
  ) {}

  ngOnChanges(): void {
    this.fetchBookings();
  }

  // Fetch Bookings
  fetchBookings(): void {
    this.bookingService.getVehicleBookings().subscribe(
      (response) => {
        this.bookings = response.content || [];
      },
      (error) => {
        console.error('Error fetching bookings:', error);
      }
    );
  }

  // Calculate Days Between Two Dates
  calculateDays(start: string, end: string): number {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  // View Details and Open Modal
  viewDetails(ref: any, modal: any): void {
    this.selectedJob = ref;
    this.modalService.open(modal, { centered: true, size: 'lg' });
  }

  // Refresh Data After Changes
  refreshPage(event: any): void {
    this.updated.emit(true);
    this.fetchBookings(); // Refresh the data
  }

}
