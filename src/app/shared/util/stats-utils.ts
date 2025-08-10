import { StatsTimeframe, StatsMetric } from '../types/api';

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
