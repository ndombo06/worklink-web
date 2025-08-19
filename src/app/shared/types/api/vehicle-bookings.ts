import type { definitions } from './api-schema';

export type VehicleBooking = definitions['VehicleBookingDto'];
export type VehicleBookingStatus = NonNullable<VehicleBooking['status']>;
