import { AuthService } from 'src/app/shared/services/auth.service';
import { Observable } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class AssetService {


  base_url: string = environment.API_url + environment.coreService+ '/api/v1';
  userType: string;

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private storageService: StorageService
  ) {
    this.userType = this.authService.getUserType();
   }


  createAsset(data): Observable<any> {
    return this.http.post(`${this.base_url}/vehicle`,data);
  }

  getAgencyAssets(agencyId, status: string, searchQuery: string, page, size, sort?: string, direction?: boolean): Observable<any> {
    let url;
    let params = new HttpParams();


    // Add sorting parameters if provided
    if (sort) {
      params = params.set('sort', sort);
      params = params.set('status', status);
      params = params.set('searchQuery', searchQuery);
      params = params.set('direction', direction ? 'ASC' : 'DESC');
    }

    if (this.userType == "agency") {
      url = `${this.base_url}/vehicle/agency/type/${agencyId}/${page}/${size}`;
    } else if (this.userType == "admin") {
      url = `${this.base_url}/vehicle/admin/${page}/${size}`;
      // Add agencyId as query parameter for admin filtering
      if (agencyId) {
        params = params.set('agencyId', agencyId.toString());
      }
    }

    return this.http.get(url, { params });
  }

  getFilteredVehicles(data, page, size): Observable<any> {
      return this.http.post(`${this.base_url}/vehicle/search/filtered/${page}/${size}`, data);
  }

  getAgencyAvailableVehicles(agencyId, start,end ,searchCriteria: string, page, size): Observable<any> {
      return this.http.get(`${this.base_url}/vehicle/agency/find-available/${agencyId}/${page}/${size}?searchCriteria=${searchCriteria??''}&start=${start??''}&end=${end??''}`);
  }

  getAdminAvailableVehicles(start, end, searchCriteria: string, page, size, location?: number): Observable<any> {
      let params = new HttpParams()
        .set('start', start ?? '')
        .set('end', end ?? '')
        .set('searchCriteria', searchCriteria ?? '')
        .set('location', (location || 1).toString()); // Default to location ID 1 if not provided

      return this.http.get(`${this.base_url}/vehicle/public-search/${page}/${size}`, { params });
  }

  getAsset(id: Int32Array): Observable<any> {
    return this.http.get(`${this.base_url}/vehicle/${id}}`);
  }

  // Vehicles without rates (daily and hourly/mileage)
  getVehiclesWithoutRates(agencyId?: number | string): Observable<any[]> {
    let params = new HttpParams();
    if (agencyId) {
      params = params.set('agencyId', String(agencyId));
    }
    return this.http.get<any[]>(`${this.base_url}/vehicle/without-rates`, { params });
  }


}
