import { httpResource } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { environment } from 'src/environments/environment';
import {
  GetBookingsGraphRequest,
  GetBookingsGraphResponse,
  GetBookingsSummaryRequest,
  GetBookingsSummaryResponse,
  GetStatsOverviewResponse,
  GetUpcomingBookingsRequest,
  GetUpcomingBookingsResponse,
  GetVehiclesOverviewResponse,
} from '../types/api/admin-stats';

@Injectable({
  providedIn: 'root',
})
export default class AdminStatsService {
  private apiUrl = `${environment.API_url}${environment.coreService}/api/v1`;
  private adminStatsUrl = `${this.apiUrl}/admin/stats`;
  private bookingsUrls = `${this.apiUrl}/vehicle-booking`;

  getOverview = httpResource<GetStatsOverviewResponse>({
    url: `${this.adminStatsUrl}/overview`,
  });

  bookingsGraphParams = signal<GetBookingsGraphRequest>({
    metric: 'count',
    timeframe: 'last_30_days',
  });
  getBookingsGraph = httpResource<GetBookingsGraphResponse>({
    url: `${this.adminStatsUrl}/bookings/graph`,
    params: this.bookingsGraphParams(),
  });

  bookingsSummaryParams = signal<GetBookingsSummaryRequest>({
    timeframe: 'last_30_days',
  });
  getBookingsSummary = httpResource<GetBookingsSummaryResponse>({
    url: `${this.adminStatsUrl}/bookings/summary`,
    params: this.bookingsSummaryParams(),
  });

  getVehiclesOverview = httpResource<GetVehiclesOverviewResponse>({
    url: `${this.adminStatsUrl}/vehicles/overview`,
  });

  upcomingBookingsParams = signal<GetUpcomingBookingsRequest>({
    page: 0,
    size: 2,
    statuses: 'BOOKED',
    searchCriteria: '',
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
