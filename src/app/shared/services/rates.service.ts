import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from './../../../environments/environment';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class RatesService {

  //base_url: string = environment.API_url + ':8300/api/v1';
  base_url: string = environment.API_url + environment.coreService+ '/api/v1';

  constructor(
    private http: HttpClient
  ) { }

  getPaginatedExpenseRates(page, size): Observable<any> {
    return this.http.get(`${this.base_url}/expense-rate/${page}/${size}`);
  }

  getPaginatedAgencyExpenseRates(agencyId, page, size): Observable<any> {
    return this.http.get(`${this.base_url}/agency/expense-rate/${agencyId}`);
  }

  createExpenseRate(data): Observable<any> {
    return this.http.post(`${this.base_url}/expense-rate`, data);
  }

  createAgencyExpenseRate(data): Observable<any> {
    return this.http.post(`${this.base_url}/agency/expense-rate`, data);
  }

  updateExpenseRate(data): Observable<any> {
    return this.http.put(`${this.base_url}/expense-rate`, data);
  }

  updateAgencyExpenseRate(data): Observable<any> {
    return this.http.put(`${this.base_url}/agency/expense-rate`, data);
  }

  getExpenseRateById(ref): Observable<any> {
    return this.http.get(`${this.base_url}/expense-rates/${ref}`);
  }

  deleteExpenseRate(ref): Observable<any> {
    return this.http.delete(`${this.base_url}/expense-rate/${ref}`);
  }


  getPaginatedTaxCodes(page, size): Observable<any> {
    return this.http.get(`${this.base_url}/taxCode/${page}/${size}`);
  }

  createTaxCode(data): Observable<any> {
    return this.http.post(`${this.base_url}/taxcode`, data);
  }

  updateTaxCode(data): Observable<any> {
    return this.http.put(`${this.base_url}/taxcode`, data);
  }

  getTaxCodeById(ref): Observable<any> {
    return this.http.get(`${this.base_url}/taxcodes/${ref}`);
  }

  deleteTaxCode(ref): Observable<any> {
    return this.http.delete(`${this.base_url}/taxcode/${ref}`);
  }

}
