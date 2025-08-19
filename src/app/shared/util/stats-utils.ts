import type { StatsMetric, StatsTimeframe } from '../types/api';

export const STATS_TIMEFRAMES: Record<StatsTimeframe, string> = {
    all_time: 'All Time',
    last_30_days: 'Last 30 Days',
    last_7_days: 'Last 7 Days',
    last_90_days: 'Last 90 Days',
    last_month: 'Last Month',
    last_year: 'Last Year',
    this_month: 'This Month',
    this_quarter: 'This Quarter',
    this_year: 'This Year',
    today: 'Today',
    yesterday: 'Yesterday',
};

export const STATS_METRICS: Record<StatsMetric, string> = {
    count: 'Count',
    revenue: 'Revenue',
};

export function formatTimestampLabel(
    timestamp: string,
    timeframe: StatsTimeframe
): string {
    const date = new Date(timestamp);

    switch (timeframe) {
        case 'today':
        case 'yesterday':
            // For single days, show hours (e.g., "2 PM", "14:00")
            return date.toLocaleTimeString('en-US', {
                hour: 'numeric',
                hour12: true,
            });

        case 'last_7_days':
            // For week view, show day names (e.g., "Mon", "Tuesday")
            return date.toLocaleDateString('en-US', {
                weekday: 'short',
            });

        case 'this_month':
        case 'last_month':
            // For monthly view, show day numbers (e.g., "14", "25")
            return date.getDate().toString();

        case 'last_90_days':
        case 'this_quarter': {
            // For quarterly view, show week format (e.g., "Week 29", "Jul 14")
            const weekStart = new Date(date);
            weekStart.setDate(date.getDate() - date.getDay());
            return weekStart.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
            });
        }
        case 'this_year':
        case 'last_year':
        case 'all_time':
            // For yearly/all-time view, show months (e.g., "Jan", "July")
            return date.toLocaleDateString('en-US', {
                month: 'short',
            });

        default:
            // Default case (last 30 days equivalent), show date (e.g., "14 Jul", "7/14")
            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
            });
    }
}
