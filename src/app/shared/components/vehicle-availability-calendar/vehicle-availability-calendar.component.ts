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
  bookedDates = signal<Date[]>([]);
  unavailableDates = signal<Date[]>([]);
  isLoading = signal(false);
  // Remove selectedDates and markAsAvailable for batch operations
  // Add a Set to track dates being updated
  updatingDates = signal<Set<string>>(new Set());
  pendingToggleRequests = 0; // Track ongoing toggle requests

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

  // Update toggleDateSelection for instant API call
  toggleDateSelection(day: any): void {
    if (this.readOnly || !day.isCurrentMonth || day.isBooked) {
      return;
    }

    const selectedDate = new Date(Date.UTC(this.currentYear(), this.currentMonth(), day.number));
    const formattedDate = selectedDate.toISOString().split('T')[0];
    const isUnavailable = this.isDateUnavailable(day);

    this.updatingDates.update(set => { set.add(formattedDate); return new Set(set); });
    this.pendingToggleRequests++;

    const apiCall = isUnavailable
      ? this.vehicleAvailabilityService.updateVehicleAvailability(this.vehicleId, [formattedDate], true)
      : this.vehicleAvailabilityService.updateVehicleAvailability(this.vehicleId, [formattedDate], false);

    apiCall.subscribe({
      next: (response) => {
        this.toastr.success(
          isUnavailable ? 'Date marked as available' : 'Date marked as unavailable'
        );
        this.updatingDates.update(set => { set.delete(formattedDate); return new Set(set); });
        this.pendingToggleRequests--;
        if (this.pendingToggleRequests === 0) {
          this.loadVehicleAvailability();
        }
      },
      error: (error) => {
        this.toastr.error(error.error?.message || 'Failed to update date');
        this.updatingDates.update(set => { set.delete(formattedDate); return new Set(set); });
        this.pendingToggleRequests--;
        if (this.pendingToggleRequests === 0) {
          this.loadVehicleAvailability();
        }
      }
    });
  }

  // Helper to check if a date is being updated
  isDateUpdating(day: any): boolean {
    if (!day.isCurrentMonth) return false;
    // Use UTC to avoid timezone issues
    const selectedDate = new Date(Date.UTC(this.currentYear(), this.currentMonth(), day.number));
    const formattedDate = selectedDate.toISOString().split('T')[0];
    return this.updatingDates().has(formattedDate);
  }

  // Helper to check if a date is in the past
  isPastDate(day: any): boolean {
    if (!day.isCurrentMonth) return false;
    const today = new Date();
    const date = new Date(this.currentYear(), this.currentMonth(), day.number);
    // Remove time part for comparison
    today.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);
    return date < today;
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

  removeUnavailableDate(day: any): void {
    if (this.readOnly || !day.isCurrentMonth || !this.isDateUnavailable(day)) {
      return; // Don't allow removal in read-only mode or for days that aren't unavailable
    }

    if (confirm('Remove this date from unavailable dates?')) {
      // Use UTC to avoid timezone issues
      const dateToRemove = new Date(Date.UTC(this.currentYear(), this.currentMonth(), day.number));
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
