import { httpResource } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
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
  private authService = inject(AuthService);

  private apiUrl = `${environment.API_url}${environment.coreService}/api/v1`;
  private statsUrl = `${this.apiUrl}/stats`;
  private bookingsUrls = `${this.apiUrl}/vehicle-booking`;

  getOverview = httpResource<GetStatsOverviewResponse>(() => {
    const agencyId = this.authService.getAgencyId();
    return {
      url: `${this.statsUrl}/overview`,
      params: agencyId ? { agencyId } : {},
    };
  });

  bookingsGraphParams = signal<GetBookingsGraphRequest>(
    (() => {
      const agencyId = this.authService.getAgencyId();
      return {
        metric: 'count' as const,
        timeframe: 'last_30_days' as const,
        ...(agencyId && { agencyId }),
      };
    })()
  );
  getBookingsGraph = httpResource<GetBookingsGraphResponse>(() => {
    const params = new URLSearchParams(
      this.bookingsGraphParams() as Record<string, string>
    ).toString();
    return `${this.statsUrl}/bookings/graph?${params}`;
  });

  bookingsSummaryParams = signal<GetBookingsSummaryRequest>(
    (() => {
      const agencyId = this.authService.getAgencyId();
      return {
        timeframe: 'all_time' as const,
        ...(agencyId && { agencyId }),
      };
    })()
  );
  getBookingsSummary = httpResource<GetBookingsSummaryResponse>(() => ({
    url: `${this.statsUrl}/bookings/summary`,
    params: this.bookingsSummaryParams(),
  }));

  getVehiclesSummary = httpResource<GetVehiclesOverviewResponse>(() => {
    const agencyId = this.authService.getAgencyId();
    return {
      url: `${this.statsUrl}/vehicles/summary`,
      params: agencyId ? { agencyId } : {},
    };
  });

  upcomingBookingsParams = signal<GetUpcomingBookingsRequest>(
    (() => {
      const agencyId = this.authService.getAgencyId();
      return {
        page: 0,
        size: 10,
        statuses: 'BOOKED' as const,
        searchCriteria: '',
        ...(agencyId && { agencyId }),
      };
    })()
  );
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
