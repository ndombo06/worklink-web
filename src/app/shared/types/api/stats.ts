import { GetBookingsGraphRequest } from './admin-stats';
import { definitions } from './api-schema';

export type StatsMetric = GetBookingsGraphRequest['metric'];
export type StatsTimeframe = GetBookingsGraphRequest['timeframe'];
export type GraphDataPoint = definitions['GraphDataPointDto'];
export type FormattedGraphDataPoint = GraphDataPoint & { label: string };
export type GroupCount<T> = {
  count: number;
  group: T;
};
