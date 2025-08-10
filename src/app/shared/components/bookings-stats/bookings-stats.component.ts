import { CommonModule } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import AdminStatsService from '../../services/admin-stats.service';
import { STATS_TIMEFRAMES, STATS_METRICS } from '../../util/stats-utils';
import { StatsTimeframe, StatsMetric } from '../../types/api';

@Component({
  selector: 'app-bookings-stats',
  styleUrl: './bookings-stats.component.css',
  templateUrl: './bookings-stats.component.html',
  imports: [CommonModule, FormsModule],
})
export default class BookingsStats {
  adminStatsService = inject(AdminStatsService);

  // Constants for selectors
  statsTimeframes = STATS_TIMEFRAMES;
  statsMetrics = STATS_METRICS;

  // Selected values for filters
  selectedTimeframe: StatsTimeframe = 'last_30_days';
  selectedMetric: StatsMetric = 'count';

  getBookingsGraph = this.adminStatsService.getBookingsGraph;
  bookingsGraphData = computed(() => this.getBookingsGraph.value());
  bookingsGraphLoading = computed(() => this.getBookingsGraph.isLoading());
  bookingsGraphError = computed(() => this.getBookingsGraph.error());

  getBookingsSummary = this.adminStatsService.getBookingsSummary;
  bookingsSummaryData = computed(() => this.getBookingsSummary.value());
  bookingsSummaryLoading = computed(() => this.getBookingsSummary.isLoading());
  bookingsSummaryError = computed(() => this.getBookingsSummary.error());

  bookingsStatsClasses = input('', {
    alias: 'class',
  });

  // Method to handle timeframe change
  onTimeframeChange() {
    // This will trigger the service to fetch new data
    // Implementation depends on how the service handles parameters
  }

  // Method to handle metric change
  onMetricChange() {
    // This will trigger the service to fetch new data
    // Implementation depends on how the service handles parameters
  }

  // Get object keys for iteration
  getObjectKeys(obj: any) {
    return Object.keys(obj);
  }
}
