import { httpResource } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from 'src/environments/environment';
import type {
    GetBookingsGraphRequest,
    GetBookingsGraphResponse,
    GetBookingsSummaryRequest,
    GetBookingsSummaryResponse,
    GetStatsOverviewResponse,
    GetUpcomingBookingsRequest,
    GetUpcomingBookingsResponse,
    GetVehiclesOverviewResponse,
} from '../types/api/stats';
import { AuthService } from './auth.service';

@Injectable({
    providedIn: 'root',
})
export default class StatsService {
    private authService = inject(AuthService)

    private apiUrl = `${environment.API_url}${environment.coreService}/api/v1`;
    private statsUrl = `${this.apiUrl}/stats`;
    private bookingsUrls = `${this.apiUrl}/vehicle-booking`;

    getOverview = httpResource<GetStatsOverviewResponse>({
        url: `${this.statsUrl}/overview`,
        params: {
            agencyId: this.authService.getAgencyId(),
        },
    });

    bookingsGraphParams = signal<GetBookingsGraphRequest>({
        metric: 'count',
        timeframe: 'last_30_days',
        agencyId: this.authService.getAgencyId()
    });
    getBookingsGraph = httpResource<GetBookingsGraphResponse>(() => {
        const params = new URLSearchParams(this.bookingsGraphParams() as Record<string, string>).toString();
        return `${this.statsUrl}/bookings/graph?${params}`;
    });

    bookingsSummaryParams = signal<GetBookingsSummaryRequest>({
        timeframe: 'all_time',
        agencyId: this.authService.getAgencyId(),
    });
    getBookingsSummary = httpResource<GetBookingsSummaryResponse>({
        url: `${this.statsUrl}/bookings/summary`,
        params: this.bookingsSummaryParams(),
    });

    getVehiclesSummary = httpResource<GetVehiclesOverviewResponse>({
        url: `${this.statsUrl}/vehicles/summary`,
        params: {
            agencyId: this.authService.getAgencyId(),
        },
    });

    upcomingBookingsParams = signal<GetUpcomingBookingsRequest>({
        page: 0,
        size: 10,
        statuses: 'BOOKED',
        searchCriteria: '',
        agencyId: this.authService.getAgencyId(),
    });
    getUpcomingBookings = httpResource<GetUpcomingBookingsResponse>(() => {
        const { page, size, ...rest } = this.upcomingBookingsParams();
        const queryParams = new URLSearchParams(
            rest as Record<string, string>
        ).toString();
        return {
            url: `${this.bookingsUrls}/${page}/${size}?${queryParams}`,
        };
    });
}
