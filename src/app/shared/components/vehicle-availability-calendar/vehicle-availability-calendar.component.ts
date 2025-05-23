import { Component, Input, OnInit, Output, EventEmitter, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VehicleAvailabilityService } from '../../services/vehicle-availability.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-vehicle-availability-calendar',
  templateUrl: './vehicle-availability-calendar.component.html',
  styleUrls: ['./vehicle-availability-calendar.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class VehicleAvailabilityCalendarComponent implements OnInit {
  @Input() vehicleId: number;
  @Input() readOnly: boolean = false;
  @Output() availabilityChanged = new EventEmitter<any>();

  // Calendar state
  currentMonth = signal(new Date().getMonth());
  currentYear = signal(new Date().getFullYear());
  selectedDates = signal<Date[]>([]);
  bookedDates = signal<Date[]>([]);
  unavailableDates = signal<Date[]>([]);
  isLoading = signal(false);
  markAsAvailable = signal(false); // Default to marking dates as unavailable

  // Calendar data
  calendarDays = computed(() => this.generateCalendarDays());
  monthName = computed(() => {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return months[this.currentMonth()];
  });

  constructor(
    private vehicleAvailabilityService: VehicleAvailabilityService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    if (this.vehicleId) {
      this.loadVehicleAvailability();
    }
  }

  loadVehicleAvailability(): void {
    this.isLoading.set(true);
    this.vehicleAvailabilityService.getVehicleAvailability(this.vehicleId)
      .subscribe({
        next: (data) => {
          // Convert string dates to Date objects
          const unavailable = data.unavailableDates?.map((d: string) => new Date(d)) || [];
          const booked = data.bookedDates?.map((d: string) => new Date(d)) || [];

          this.unavailableDates.set(unavailable);
          this.bookedDates.set(booked);
          this.isLoading.set(false);
        },
        error: (error) => {
          console.error('Error loading vehicle availability', error);
          this.toastr.error(error.error?.message || 'Failed to load vehicle availability');
          this.isLoading.set(false);
        }
      });
  }

  saveChanges(): void {
    if (!this.vehicleId) {
      this.toastr.error('Vehicle ID is required');
      return;
    }

    this.isLoading.set(true);

    // Format dates as ISO strings for the API (YYYY-MM-DD)
    const formattedDates = this.selectedDates().map(date => date.toISOString().split('T')[0]);
    const isAvailable = this.markAsAvailable();

    // Success message based on availability status
    const successMessage = isAvailable
      ? 'Vehicle availability dates marked as available successfully'
      : 'Vehicle availability dates marked as unavailable successfully';

    this.vehicleAvailabilityService.updateVehicleAvailability(this.vehicleId, formattedDates, isAvailable)
      .subscribe({
        next: (response) => {
          this.toastr.success(  successMessage);
          this.loadVehicleAvailability();  
          this.selectedDates.set([]);
          this.isLoading.set(false);
        },
        error: (error) => {
          console.error('Error updating vehicle availability', error);
          this.toastr.error(error.error?.message || 'Failed to update vehicle availability');
          this.isLoading.set(false);
        }
      });
  }

  clearAllUnavailableDates(): void {
    if (!this.vehicleId) {
      this.toastr.error('Vehicle ID is required');
      return;
    }

    if (confirm('Are you sure you want to clear all unavailable dates? This action cannot be undone.')) {
      this.isLoading.set(true);

      this.vehicleAvailabilityService.clearUnavailableDates(this.vehicleId)
        .subscribe({
          next: (response) => {
            this.toastr.success(response.message || 'All unavailable dates cleared successfully');
            this.loadVehicleAvailability(); // Reload to get the latest data
            this.availabilityChanged.emit(response);
            this.isLoading.set(false);
          },
          error: (error) => {
            console.error('Error clearing unavailable dates', error);
            this.toastr.error(error.error?.message || 'Failed to clear unavailable dates');
            this.isLoading.set(false);
          }
        });
    }
  }

  onPreviousMonth(): void {
    if (this.currentMonth() === 0) {
      this.currentMonth.set(11);
      this.currentYear.set(this.currentYear() - 1);
    } else {
      this.currentMonth.set(this.currentMonth() - 1);
    }
  }

  onNextMonth(): void {
    if (this.currentMonth() === 11) {
      this.currentMonth.set(0);
      this.currentYear.set(this.currentYear() + 1);
    } else {
      this.currentMonth.set(this.currentMonth() + 1);
    }
  }

  toggleDateSelection(day: any): void {
    if (this.readOnly || !day.isCurrentMonth || day.isBooked) {
      return; // Don't allow selection in read-only mode or for days from other months or booked days
    }

    const selectedDate = new Date(this.currentYear(), this.currentMonth(), day.number+1);
    const index = this.selectedDates().findIndex(date =>
      date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear()
    );

    if (index === -1) {
      // Add date to selection
      this.selectedDates.update(dates => [...dates, selectedDate]);

      // Show toast notification about what will happen with this date
      const actionMessage = this.markAsAvailable()
        ? 'Date will be marked as available'
        : 'Date will be marked as unavailable';
      this.toastr.info(actionMessage, 'Selection Added');
    } else {
      // Remove date from selection
      this.selectedDates.update(dates => dates.filter((_, i) => i !== index));
    }
  }

  removeUnavailableDate(day: any): void {
    if (this.readOnly || !day.isCurrentMonth || !this.isDateUnavailable(day)) {
      return; // Don't allow removal in read-only mode or for days that aren't unavailable
    }

    if (confirm('Remove this date from unavailable dates?')) {
      const dateToRemove = new Date(this.currentYear(), this.currentMonth(), day.number);
      const formattedDate = dateToRemove.toISOString().split('T')[0];

      this.isLoading.set(true);

      this.vehicleAvailabilityService.removeUnavailableDates(this.vehicleId, [formattedDate])
        .subscribe({
          next: (response) => {
            this.toastr.success(response.message || 'Date removed from unavailable dates');
            this.loadVehicleAvailability(); // Reload to get the latest data
            this.isLoading.set(false);
          },
          error: (error) => {
            console.error('Error removing unavailable date', error);
            this.toastr.error(error.error?.message || 'Failed to remove unavailable date');
            this.isLoading.set(false);
          }
        });
    }
  }

  isDateSelected(day: any): boolean {
    if (!day.isCurrentMonth) return false;

    return this.selectedDates().some(date =>
      date.getDate() === day.number+1 &&
      date.getMonth() === this.currentMonth() &&
      date.getFullYear() === this.currentYear()
    );
  }

  isDateUnavailable(day: any): boolean {
    if (!day.isCurrentMonth) return false;

    return this.unavailableDates().some(date =>
      date.getDate() === day.number &&
      date.getMonth() === this.currentMonth() &&
      date.getFullYear() === this.currentYear()
    );
  }

  isDateBooked(day: any): boolean {
    if (!day.isCurrentMonth) return false;

    return this.bookedDates().some(date =>
      date.getDate() === day.number &&
      date.getMonth() === this.currentMonth() &&
      date.getFullYear() === this.currentYear()
    );
  }

  getDateTitle(day: any): string {
    if (!day.isCurrentMonth) return '';
    if (this.readOnly) return '';

    if (this.isDateBooked(day)) {
      return 'Booked - cannot be modified';
    }

    if (this.isDateUnavailable(day)) {
      return 'Right-click to remove from unavailable dates';
    }

    if (this.isDateSelected(day)) {
      return this.markAsAvailable()
        ? 'Selected to be marked as available'
        : 'Selected to be marked as unavailable';
    }

    return this.markAsAvailable()
      ? 'Click to select for marking as available'
      : 'Click to select for marking as unavailable';
  }

  generateCalendarDays() {
    const year = this.currentYear();
    const month = this.currentMonth();

    // Get the first day of the month
    const firstDay = new Date(year, month, 1);
    // Get the last day of the month
    const lastDay = new Date(year, month + 1, 0);

    // Get the day of the week for the first day (0 = Sunday, 1 = Monday, etc.)
    let firstDayOfWeek = firstDay.getDay();
    // Adjust for Monday as first day of week
    firstDayOfWeek = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

    // Calculate days from previous month to display
    const daysFromPrevMonth = firstDayOfWeek;
    const prevMonth = month === 0 ? 11 : month - 1;
    const prevMonthYear = month === 0 ? year - 1 : year;
    const prevMonthLastDay = new Date(prevMonthYear, prevMonth + 1, 0).getDate();

    // Calculate days from next month to display
    const totalDaysToShow = 42; // 6 rows of 7 days
    const daysFromNextMonth = totalDaysToShow - lastDay.getDate() - daysFromPrevMonth;

    // Generate calendar days array
    const days = [];

    // Add days from previous month
    for (let i = prevMonthLastDay - daysFromPrevMonth + 1; i <= prevMonthLastDay; i++) {
      days.push({
        number: i,
        isCurrentMonth: false,
        isToday: false,
        isBooked: false,
        isUnavailable: false
      });
    }

    // Add days from current month
    const today = new Date();
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const isToday =
        today.getDate() === i &&
        today.getMonth() === month &&
        today.getFullYear() === year;

      days.push({
        number: i,
        isCurrentMonth: true,
        isToday,
        isBooked: this.isDateBooked({ number: i, isCurrentMonth: true }),
        isUnavailable: this.isDateUnavailable({ number: i, isCurrentMonth: true })
      });
    }

    // Add days from next month
    for (let i = 1; i <= daysFromNextMonth; i++) {
      days.push({
        number: i,
        isCurrentMonth: false,
        isToday: false,
        isBooked: false,
        isUnavailable: false
      });
    }

    return days;
  }
}
