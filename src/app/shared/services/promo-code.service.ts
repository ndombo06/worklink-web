// src/app/services/promo-code.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PromoCode } from '../models/promo-code.model';
import { Page } from '../models/page.model';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PromoCodeService {
  baseUrl: string = environment.API_url + environment.coreService+ '/api/v1/promo-code';
  constructor(private http: HttpClient) {}

  getPromoCodes(agencyId?: number, status?: string[], query?: string, page: number = 0, size: number = 25, sort: string = 'createdDate', direction: Boolean = true): Observable<Page<PromoCode>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sort)
      .set('direction', direction?'ASC': 'DESC');

    if (agencyId) {
      params = params.set('agencyId', agencyId.toString());
    }
    if (status) {
      params = params.set('statuses', status.join(','));
    }
    if (query) {
      params = params.set('query', query);
    }

    return this.http.get<Page<PromoCode>>(this.baseUrl, { params });
  }

  getPromoCodeById(id: number): Observable<PromoCode> {
    return this.http.get<PromoCode>(`${this.baseUrl}/${id}`);
  }

  createPromoCode(promoCode: any): Observable<PromoCode> {
    return this.http.post<PromoCode>(this.baseUrl, promoCode);
  }

  updatePromoCode(promoCode: PromoCode): Observable<PromoCode> {
    return this.http.put<PromoCode>(this.baseUrl, promoCode);
  }

  deletePromoCode(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  activatePromoCode(id: number): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/activate/${id}`, {});
  }
}
