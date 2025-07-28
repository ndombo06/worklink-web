import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';
import { environment } from 'src/environments/environment';

export interface TaxRate {
  id?: number;
  name: string;
  percentage: number;
  description?: string;
  active: boolean;
  agencyId: number;
  createdDate?: string;
  lastModifiedDate?: string;
}

export interface TaxRateCreateRequest {
  name: string;
  percentage: number;
  description?: string;
  active?: boolean;
  agencyId: number;
}

export interface TaxRateUpdateRequest {
  name: string;
  percentage: number;
  description?: string;
  active: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class TaxRateService {

  private baseUrl: string = environment.API_url + environment.coreService + '/api/tax-rates';
  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  constructor(private http: HttpClient) { }

  // Get all tax rates for an agency
  getTaxRatesByAgency(agencyId: number): Observable<TaxRate[]> {
    if (!agencyId || agencyId <= 0) {
      return throwError(() => new Error('Invalid agency ID'));
    }

    return this.http.get<TaxRate[]>(`${this.baseUrl}/agency/${agencyId}`)
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  // Get active tax rates for an agency
  getActiveTaxRatesByAgency(agencyId: number): Observable<TaxRate[]> {
    if (!agencyId || agencyId <= 0) {
      return throwError(() => new Error('Invalid agency ID'));
    }

    return this.http.get<TaxRate[]>(`${this.baseUrl}/agency/${agencyId}/active`)
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  // Get a specific tax rate
  getTaxRate(id: number): Observable<TaxRate> {
    if (!id || id <= 0) {
      return throwError(() => new Error('Invalid tax rate ID'));
    }

    return this.http.get<TaxRate>(`${this.baseUrl}/${id}`)
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  // Create a new tax rate
  createTaxRate(taxRate: TaxRate | TaxRateCreateRequest): Observable<TaxRate> {
    if (!this.validateTaxRate(taxRate)) {
      return throwError(() => new Error('Invalid tax rate data'));
    }

    return this.http.post<TaxRate>(this.baseUrl, taxRate, this.httpOptions)
      .pipe(
        catchError(this.handleError)
      );
  }

  // Update an existing tax rate
  updateTaxRate(id: number, taxRate: TaxRate | TaxRateUpdateRequest): Observable<TaxRate> {
    if (!id || id <= 0) {
      return throwError(() => new Error('Invalid tax rate ID'));
    }

    if (!this.validateTaxRate(taxRate)) {
      return throwError(() => new Error('Invalid tax rate data'));
    }

    return this.http.put<TaxRate>(`${this.baseUrl}/${id}`, taxRate, this.httpOptions)
      .pipe(
        catchError(this.handleError)
      );
  }

  // Activate a tax rate
  activateTaxRate(id: number): Observable<void> {
    if (!id || id <= 0) {
      return throwError(() => new Error('Invalid tax rate ID'));
    }

    return this.http.patch<void>(`${this.baseUrl}/${id}/activate`, {}, this.httpOptions)
      .pipe(
        catchError(this.handleError)
      );
  }

  // Deactivate a tax rate
  deactivateTaxRate(id: number): Observable<void> {
    if (!id || id <= 0) {
      return throwError(() => new Error('Invalid tax rate ID'));
    }

    return this.http.patch<void>(`${this.baseUrl}/${id}/deactivate`, {}, this.httpOptions)
      .pipe(
        catchError(this.handleError)
      );
  }

  // Delete a tax rate
  deleteTaxRate(id: number): Observable<void> {
    if (!id || id <= 0) {
      return throwError(() => new Error('Invalid tax rate ID'));
    }

    return this.http.delete<void>(`${this.baseUrl}/${id}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  // Utility methods

  // Check if a tax rate name exists for an agency
  checkTaxRateNameExists(agencyId: number, name: string, excludeId?: number): Observable<boolean> {
    return new Observable(observer => {
      this.getTaxRatesByAgency(agencyId).subscribe({
        next: (taxRates) => {
          const exists = taxRates.some(rate =>
            rate.name.toLowerCase() === name.toLowerCase() &&
            (!excludeId || rate.id !== excludeId)
          );
          observer.next(exists);
          observer.complete();
        },
        error: (error) => observer.error(error)
      });
    });
  }

  // Get tax rate by name for an agency
  getTaxRateByName(agencyId: number, name: string): Observable<TaxRate | null> {
    return new Observable(observer => {
      this.getTaxRatesByAgency(agencyId).subscribe({
        next: (taxRates) => {
          const taxRate = taxRates.find(rate =>
            rate.name.toLowerCase() === name.toLowerCase()
          );
          observer.next(taxRate || null);
          observer.complete();
        },
        error: (error) => observer.error(error)
      });
    });
  }

  // Validate tax rate data
  private validateTaxRate(taxRate: any): boolean {
    if (!taxRate) return false;

    // Check required fields
    if (!taxRate.name || typeof taxRate.name !== 'string' || taxRate.name.trim().length === 0) {
      return false;
    }

    if (taxRate.percentage === undefined || taxRate.percentage === null ||
        typeof taxRate.percentage !== 'number' || taxRate.percentage < 0 || taxRate.percentage > 100) {
      return false;
    }

    if (!taxRate.agencyId || typeof taxRate.agencyId !== 'number' || taxRate.agencyId <= 0) {
      return false;
    }

    // Check optional fields
    if (taxRate.description !== undefined && taxRate.description !== null &&
        (typeof taxRate.description !== 'string' || taxRate.description.length > 255)) {
      return false;
    }

    return true;
  }

  // Error handling
  private handleError = (error: HttpErrorResponse) => {
    let errorMessage = 'An unknown error occurred';

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Client Error: ${error.error.message}`;
    } else {
      // Server-side error
      switch (error.status) {
        case 400:
          errorMessage = error.error?.message || 'Bad request - invalid data provided';
          break;
        case 401:
          errorMessage = 'Unauthorized - please log in again';
          break;
        case 403:
          errorMessage = 'Forbidden - you do not have permission to perform this action';
          break;
        case 404:
          errorMessage = 'Tax rate not found';
          break;
        case 409:
          errorMessage = error.error?.message || 'Conflict - tax rate name already exists or is in use';
          break;
        case 422:
          errorMessage = error.error?.message || 'Validation error - please check your input';
          break;
        case 500:
          errorMessage = 'Internal server error - please try again later';
          break;
        case 0:
          errorMessage = 'Network error - please check your connection';
          break;
        default:
          errorMessage = error.error?.message || `Server Error: ${error.status}`;
      }
    }

    console.error('TaxRateService Error:', error);
    return throwError(() => ({ ...error, message: errorMessage }));
  };
}
