import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class VehicleBookingService {

  private baseUrl = 'http://94.72.116.223:8300/api/v1/vehicle-booking/agency';

  constructor(private http: HttpClient) {}

  // Fetch parameters from localStorage
  private getParamsFromStorage(): { agencyId: string; page: string; size: string; status: string; searchCriteria: string } {
    return {
      agencyId: localStorage.getItem('agencyId') || '1',
      page: localStorage.getItem('page') || '0',
      size: localStorage.getItem('size') || '25',
      searchCriteria: localStorage.getItem('searchCriteria') || '',
      status: localStorage.getItem('status') || '',
    };
  }

  // Fetch vehicle bookings dynamically
  getVehicleBookings(): Observable<any> {
    const params = this.getParamsFromStorage();
    let url = `${this.baseUrl}/${params.agencyId}/${params.page}/${params.size}`;

    // Append query parameters dynamically
    const queryParams: any = {};
    if (params.searchCriteria) queryParams.searchCriteria = params.searchCriteria;
    if (params.status) queryParams.status = params.status;

    // HTTP GET Request with query params
    return this.http.get<any>(url, { params: queryParams });
  }
}
