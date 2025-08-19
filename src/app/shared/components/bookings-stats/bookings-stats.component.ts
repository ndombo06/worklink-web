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
import StatsService from '../../services/stats.service';
import { STATS_TIMEFRAMES, STATS_METRICS } from '../../util/stats-utils';
import { StatsTimeframe, StatsMetric } from '../../types/api';
import { BarChartComponent } from '../chats/bar-chat/bar-chart.component';
import { StackedBarChatComponent } from '../chats/stacked-bar-chart/stacked-bar-chart.component';
import { DonutChartComponent } from '../chats/donut-chart/donut-chart.component';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-bookings-stats',
    styleUrl: './bookings-stats.component.css',
    templateUrl: './bookings-stats.component.html',
    imports: [
        CommonModule,
        FormsModule,
        BarChartComponent,
        StackedBarChatComponent,
        DonutChartComponent,
    ],
})
export default class BookingsStats {
    authService = inject(AuthService)
    statsService = inject(StatsService);

    // Constants for selectors
    statsTimeframes = STATS_TIMEFRAMES;
    statsMetrics = STATS_METRICS;

    // Selected values for filters
    selectedTimeframe = signal<StatsTimeframe>('last_30_days');
    selectedMetric = signal<StatsMetric>('count');

    getBookingsGraph = this.statsService.getBookingsGraph;
    bookingsGraphData = computed(() => this.getBookingsGraph.value());
    bookingsGraphLoading = computed(() => this.getBookingsGraph.isLoading());
    bookingsGraphError = computed(() => this.getBookingsGraph.error());

    getBookingsSummary = this.statsService.getBookingsSummary;
    bookingsSummaryData = computed(() => ({
        ...this.getBookingsSummary.value(),
        byStatus: this.getBookingsSummary
            .value()
            .byStatus.filter(
                (item) => !['AUTHORIZED', 'RESERVED'].includes(item.group)
            )
            .map((item) => ({
                ...item,
                group: item.group === 'WAITINGAUTH' ? 'IN_PROGESSS' : item.group,
            })), // Normalize group names
    }));
    bookingsSummaryLoading = computed(() => this.getBookingsSummary.isLoading());
    bookingsSummaryError = computed(() => this.getBookingsSummary.error());

    bookingsStatsClasses = input('', {
        alias: 'class',
    });

    onTimeframeChange() {
        this.statsService.bookingsGraphParams.update((params) => ({
            ...params,
            timeframe: this.selectedTimeframe(),
        }));
    }

    onMetricChange() {
        this.statsService.bookingsGraphParams.update((params) => ({
            ...params,
            metric: this.selectedMetric(),
        }));
    }

    // Get object keys for iteration
    getObjectKeys(obj: any) {
        return Object.keys(obj);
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
