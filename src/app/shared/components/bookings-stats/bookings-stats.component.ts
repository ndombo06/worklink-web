import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import AdminStatsService from '../../services/admin-stats.service';
import {
  STATS_TIMEFRAMES,
  STATS_METRICS,
  formatTimestampForGraph,
} from '../../util/stats-utils';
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
  selectedTimeframe = signal<StatsTimeframe>('last_30_days');
  selectedMetric = signal<StatsMetric>('count');

  getBookingsGraph = this.adminStatsService.getBookingsGraph;
  bookingsGraphData = computed(() => {
    if (this.getBookingsGraph.hasValue()) {
      const data = formatTimestampForGraph(
        this.getBookingsGraph.value(),
        this.selectedTimeframe()
      );
      return data;
    }
  });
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

  // Color palette for dynamic color assignment
  private colorPalette = [
    '#4e73df', // Primary blue
    '#1cc88a', // Success green
    '#36b9cc', // Info cyan
    '#f6c23e', // Warning yellow
    '#e74a3b', // Danger red
    '#858796', // Secondary gray
    '#5a5c69', // Dark gray
    '#8e44ad', // Purple
    '#e67e22', // Orange
    '#2ecc71', // Emerald
    '#3498db', // Blue
    '#9b59b6', // Amethyst
    '#f39c12', // Orange
    '#d35400', // Pumpkin
    '#c0392b', // Alizarin
    '#27ae60', // Nephritis
    '#8e44ad', // Wisteria
    '#2980b9', // Belize hole
    '#e74c3c', // Pomegranate
    '#f1c40f', // Sunflower
  ];

  // Generate colors for categories
  generateColors(categories: string[]): { [key: string]: string } {
    const colorMap: { [key: string]: string } = {};
    categories.forEach((category, index) => {
      colorMap[category] = this.colorPalette[index % this.colorPalette.length];
    });
    return colorMap;
  }

  // Generate Bootstrap color classes for progress bars
  generateBootstrapClasses(categories: string[]): { [key: string]: string } {
    const bootstrapClasses = [
      'bg-primary',
      'bg-success',
      'bg-info',
      'bg-warning',
      'bg-danger',
      'bg-secondary',
      'bg-dark',
    ];
    const classMap: { [key: string]: string } = {};
    categories.forEach((category, index) => {
      classMap[category] = bootstrapClasses[index % bootstrapClasses.length];
    });
    return classMap;
  }

  // Calculate percentage for progress bars
  calculatePercentage(value: number, total: number): number {
    return total > 0 ? Math.round((value / total) * 100) : 0;
  }

  // Get data from backend service
  get paymentMethodsData() {
    const data = this.bookingsSummaryData()?.byPaymentMethod || [];
    return data.map((item) => ({ name: item.group, value: item.count }));
  }

  get bookingStatusData() {
    const data = this.bookingsSummaryData()?.byStatus || [];
    return data.map((item) => ({ name: item.group, value: item.count }));
  }

  get bookingSourceData() {
    const data = this.bookingsSummaryData()?.bySource || [];
    return data.map((item) => ({ name: item.group, value: item.count }));
  }

  // Get colors for each section
  get paymentMethodColors() {
    return this.generateColors(
      this.paymentMethodsData.map((item) => item.name)
    );
  }

  get paymentMethodBootstrapClasses() {
    return this.generateBootstrapClasses(
      this.paymentMethodsData.map((item) => item.name)
    );
  }

  get bookingStatusColors() {
    return this.generateColors(this.bookingStatusData.map((item) => item.name));
  }

  get bookingStatusBootstrapClasses() {
    return this.generateBootstrapClasses(
      this.bookingStatusData.map((item) => item.name)
    );
  }

  get bookingSourceColors() {
    return this.generateColors(this.bookingSourceData.map((item) => item.name));
  }

  get bookingSourceBootstrapClasses() {
    return this.generateBootstrapClasses(
      this.bookingSourceData.map((item) => item.name)
    );
  }

  // Calculate totals
  get paymentMethodsTotal() {
    return this.paymentMethodsData.reduce((sum, item) => sum + item.value, 0);
  }

  get bookingStatusTotal() {
    return this.bookingStatusData.reduce((sum, item) => sum + item.value, 0);
  }

  get bookingSourceTotal() {
    return this.bookingSourceData.reduce((sum, item) => sum + item.value, 0);
  }

  get bookingSourceConversionRate() {
    const data = this.bookingSourceData;
    if (data.length === 0) return 0;

    // Find the primary platform source (first item typically represents the main platform)
    const primarySource = data[0];
    return primarySource
      ? this.calculatePercentage(primarySource.value, this.bookingSourceTotal)
      : 0;
  }
}
