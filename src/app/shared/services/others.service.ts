import { environment } from './../../../environments/environment';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class OthersService {

  //base_url: string = environment.API_url + ':8300/api/v1';
  base_url: string = environment.API_url + environment.coreService+ '/api/v1';

  constructor(
    private http: HttpClient
  ) { }

  // Services for charge rates
  getPaginatedChargeRate(page, size): Observable<any> {
    return this.http.get(`${this.base_url}/charge-rate/${page}/${size}`);
  }

  createChargeRate(data): Observable<any> {
    return this.http.post(`${this.base_url}/charge-rate`, data);
  }

  updateChargeRate(data): Observable<any> {
    return this.http.put(`${this.base_url}/charge-rate`, data);
  }

  getChargeRateById(ref): Observable<any> {
    return this.http.get(`${this.base_url}/charge-rate/${ref}`);
  }

  deleteChargeRate(ref): Observable<any> {
    return this.http.delete(`${this.base_url}/charge-rate/${ref}`);
  }

  // Manage VAT rates
  getPaginatedVATRate(page, size): Observable<any> {
    return this.http.get(`${this.base_url}/vat-rate/${page}/${size}`);
  }

  createVATRate(data): Observable<any> {
    return this.http.post(`${this.base_url}/vat-rate`, data);
  }

  updateVATRate(data): Observable<any> {
    return this.http.put(`${this.base_url}/vat-rate`, data);
  }

  getVATRateById(ref): Observable<any> {
    return this.http.get(`${this.base_url}/vat-rate/${ref}`);
  }

  deleteVATRate(ref): Observable<any> {
    return this.http.delete(`${this.base_url}/vat-rate/${ref}`);
  }

}
