import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class VehicleService {

  base_url: string = environment.API_url + environment.coreService+ '/api/v1';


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
