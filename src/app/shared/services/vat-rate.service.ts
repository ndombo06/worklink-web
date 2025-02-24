import { environment } from './../../../environments/environment';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class VatRateService {

  //base_url: string = environment.API_url + ':8300/api/v1';
  base_url: string = environment.API_url + environment.coreService+ '/api/v1';

  constructor(
    private http: HttpClient
  ) { }

  getAllRates(page, size): Observable<any> {
    return this.http.get(`${this.base_url}/vat-rate`);
  }

  // Provide just the vat rate
  createVatRate(data): Observable<any> {
    return this.http.post(`${this.base_url}/vat-rate`, data);
  }

  // Provide the vat rate and id
  updateVatRate(data): Observable<any> {
    return this.http.put(`${this.base_url}/vat-rate`, data);
  }

  // Provide the vat rate and id
  getVatRateById(id): Observable<any> {
    return this.http.get(`${this.base_url}/vat-rate/${id}`);
  }

  // Provide the vat rate and id
  deleteVatRateById(id): Observable<any> {
    return this.http.delete(`${this.base_url}/vat-rate/${id}`);
  }

    // Provide the vat rate and id
    getPaginatedVatRateById(page, id): Observable<any> {
      return this.http.get(`${this.base_url}/vat-rate/${page}/${id}`);
    }



}
