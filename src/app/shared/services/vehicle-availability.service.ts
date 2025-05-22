import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class VehicleAvailabilityService {
  base_url: string = environment.API_url + environment.coreService + '/api/v1';

  constructor(private http: HttpClient) {}

  /**
   * Get vehicle availability for a specific vehicle
   * @param vehicleId The ID of the vehicle
   * @returns Observable of vehicle availability dates
   */
  getVehicleAvailability(vehicleId: number): Observable<any> {
    return this.http.get(`${this.base_url}/vehicle/${vehicleId}/availability`);
  }

  /**
   * Update vehicle availability by adding available or unavailable dates
   * @param vehicleId The ID of the vehicle
   * @param dates Array of dates to update
   * @param isAvailable Whether the dates should be marked as available (true) or unavailable (false)
   * @returns Observable of the updated vehicle availability
   */
  updateVehicleAvailability(vehicleId: number, dates: string[], isAvailable: boolean): Observable<any> {
    return this.http.post(`${this.base_url}/vehicle/${vehicleId}/availability?isAvailable=${isAvailable}`, { dates });
  }

  /**
   * Remove unavailable dates from a vehicle's availability
   * @param vehicleId The ID of the vehicle
   * @param dates Array of dates to remove from unavailable dates
   * @returns Observable of the updated vehicle availability
   */
  removeUnavailableDates(vehicleId: number, dates: string[]): Observable<any> {
    return this.http.delete(`${this.base_url}/vehicle/${vehicleId}/availability`, { body: { dates } });
  }

  /**
   * Clear all unavailable dates for a vehicle
   * @param vehicleId The ID of the vehicle
   * @returns Observable of the operation result
   */
  clearUnavailableDates(vehicleId: number): Observable<any> {
    return this.http.delete(`${this.base_url}/vehicle/${vehicleId}/availability/all`);
  }
}
