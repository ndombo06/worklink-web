import type { definitions, paths } from './api-schema';

export type GetStatsOverviewResponse =
    paths['/api/v1/stats/overview']['get']['responses']['200']['schema'];

export type GetBookingsGraphRequest =
    paths['/api/v1/stats/bookings/graph']['get']['parameters']['query'];
export type GetBookingsGraphResponse =
    paths['/api/v1/stats/bookings/graph']['get']['responses']['200']['schema'];

export type GetBookingsSummaryRequest =
    paths['/api/v1/stats/bookings/summary']['get']['parameters']['query'];
export type GetBookingsSummaryResponse =
    paths['/api/v1/stats/bookings/summary']['get']['responses']['200']['schema'];

export type GetVehiclesOverviewResponse =
    paths['/api/v1/stats/vehicles/summary']['get']['responses']['200']['schema'];

export type GetUpcomingVehicleBookingsParams =
    paths['/api/v1/vehicle-booking/{page}/{size}']['get']['parameters']['path'];
export type GetUpcomingVehicleBookingsQuery =
    paths['/api/v1/vehicle-booking/{page}/{size}']['get']['parameters']['query'];
export type GetUpcomingBookingsRequest = GetUpcomingVehicleBookingsParams &
    GetUpcomingVehicleBookingsQuery;
export type GetUpcomingBookingsResponse =
    paths['/api/v1/vehicle-booking/{page}/{size}']['get']['responses']['200']['schema'];

export type StatsMetric = GetBookingsGraphRequest['metric'];
export type StatsTimeframe = GetBookingsGraphRequest['timeframe'];
export type GraphDataPoint = definitions['GraphDataPointDto'];
export type FormattedGraphDataPoint = GraphDataPoint & { label: string };
export type GroupCount<T> = {
    count: number;
    group: T;
};
