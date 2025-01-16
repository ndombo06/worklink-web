import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class VehicleService {
  private baseUrl = 'http://94.72.116.223:8380/api/v1/vehicle';

  base_url: string = environment.API_url + '/worklink-api/api/v1';


  constructor(private http: HttpClient) {}

  /**
   * Fetch vehicle details by ID.
   * @param id Vehicle ID
   * @returns Observable of vehicle details
   */
  getVehicleById(id: number): Observable<any> {
    const url = `${this.base_url}/vehicle-booking/${id}`;
    return this.http.get<any>(url);
  }
}
