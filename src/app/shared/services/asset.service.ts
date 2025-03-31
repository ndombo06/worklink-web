import { AuthService } from 'src/app/shared/services/auth.service';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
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

  getAgencyAssets(agencyId, status: string, searchCriteria: string, page, size): Observable<any> {

    if(this.userType == "agency")
      return this.http.get(`${this.base_url}/vehicle/agency/type/${agencyId}/${page}/${size}?searchCriteria=${searchCriteria??''}`);
    else   if(this.userType == "admin")
      return this.http.get(`${this.base_url}/vehicle/admin/${page}/${size}`);

  }

  getFilteredVehicles(data, page, size): Observable<any> {
      return this.http.post(`${this.base_url}/vehicle/search/filtered/${page}/${size}`, data);
  }

  getAgencyAvailableVehicles(agencyId, start,end ,searchCriteria: string, page, size): Observable<any> {
      return this.http.get(`${this.base_url}/vehicle/agency/find-available/${agencyId}/${page}/${size}?searchCriteria=${searchCriteria??''}&start=${start??''}&end=${end??''}`);
  }

  getAsset(id: Int32Array): Observable<any> {
    return this.http.get(`${this.base_url}/vehicle/${id}}`);
  }


}
