import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { StorageService } from './storage.service';

// Type Definitions
export interface Currency {
    active?: boolean;
    code?: string;
    decimalPlaces?: number;
    name?: string;
    symbol?: string;
}

export interface ExchangeRate {
    createdAt?: string;
    fromCurrency?: string;
    id?: number;
    isActive?: boolean;
    rate?: number;
    rateDate?: string;
    source?: string;
    toCurrency?: string;
}

export interface BatchExchangeRateRequest {
    baseCurrency?: string;
    targetCurrencies?: string[];
}

export interface ConvertCurrencyRequest {
    amount?: number;
    fromCurrency?: string;
    toCurrency?: string;
}

export interface ConvertCurrencyResponse {
    convertedAmount: number;
    originalAmount: number;
    toCurrency: string;
    exchangeRate: number;
    fromCurrency: string;
    rateDate: [number, number, number, number, number, number, number];
    source: string;
}

export interface CreateCurrencyRequest {
    code?: string;
    name?: string;
    symbol?: string;
}

// API Response Types
export type GetCurrenciesResponse = Currency[];
export type GetActiveCurrenciesResponse = Currency[];
export type GetCurrencyResponse = Currency;
export type BatchExchangeRatesResponse = ExchangeRate[];
export type GetExchangeRateResponse = ExchangeRate;
export type GetLatestExchangeRatesResponse = ExchangeRate;
export type InitializeDefaultCurrenciesResponse = string;
export type RefreshExchangeRatesResponse = string;

@Injectable({
    providedIn: 'root'
})
export class CurrencyService {
    private baseUrl: string = environment.API_url + environment.coreService + '/api/v1';
    private http = inject(HttpClient);
    private storageService = inject(StorageService);

    // Base currency management
    private baseCurrencySubject = new BehaviorSubject<string | null>(null); // Default to null to detect unset state
    public baseCurrency$ = this.baseCurrencySubject.asObservable();

    constructor() {
        // Initialize with stored currency on service creation
        this.initializeBaseCurrency();
    }

    /**
     * Initialize base currency from local storage
     */
    private initializeBaseCurrency(): void {
        const storedCurrency = this.getBaseCurrency();
        if (storedCurrency) {
            this.baseCurrencySubject.next(storedCurrency);
        }
    }

    /**
     * Store base currency in local storage and update observable
     * @param currency - The currency code (e.g., 'USD', 'EUR', 'GBP')
     */
    storeBaseCurrency(currency: string): void {
        if (currency) {
            localStorage.setItem(
                'agencyBaseCurrency',
                this.storageService.encrypt(currency)
            );
            this.baseCurrencySubject.next(currency);
        }
    }

    /**
     * Get base currency from local storage
     * @returns The base currency code or null if not found
     */
    getBaseCurrency(): string | null {
        const encryptedCurrency = localStorage.getItem('agencyBaseCurrency');
        if (encryptedCurrency) {
            try {
                return this.storageService.decrypt(encryptedCurrency);
            } catch (error) {
                console.error('Error decrypting base currency:', error);
                this.clearBaseCurrency();
                return null;
            }
        }
        return null;
    }

    /**
     * Get base currency as observable
     * @returns Observable of the current base currency
     */
    getBaseCurrencyObservable(): Observable<string | null> {
        return this.baseCurrency$;
    }

    /**
     * Get current base currency value synchronously
     * @returns Current base currency code or null if not set
     */
    getCurrentBaseCurrency(): string | null {
        return this.baseCurrencySubject.value;
    }

    /**
     * Clear base currency from local storage and reset to default
     */
    clearBaseCurrency(): void {
        localStorage.removeItem('agencyBaseCurrency');
        this.baseCurrencySubject.next(null); // Reset to null instead of USD
    }

    /**
     * Check if base currency is available
     * @returns True if base currency is stored, false otherwise
     */
    hasBaseCurrency(): boolean {
        return this.getBaseCurrency() !== null;
    }

    /**
     * Check if base currency is set (not null)
     * @returns True if base currency is set, false if null
     */
    isBaseCurrencySet(): boolean {
        return this.getCurrentBaseCurrency() !== null;
    }

    /**
     * Update base currency (useful when currency is changed in settings)
     * @param currency - The new currency code
     */
    updateBaseCurrency(currency: string): void {
        this.storeBaseCurrency(currency);
    }

    /**
     * Get all active currencies
     */
    getCurrencies(): Observable<Currency[]> {
        return this.http.get<GetActiveCurrenciesResponse>(`${this.baseUrl}/currencies/active`)
            .pipe(
                catchError(error => {
                    console.error('Failed to fetch currencies:', error);
                    return throwError(() => new Error('Unable to fetch supported currencies. Please try again later.'));
                })
            );
    }

    /**
     * Get all currencies (active and inactive)
     */
    getAllCurrencies(): Observable<Currency[]> {
        return this.http.get<GetCurrenciesResponse>(`${this.baseUrl}/currencies`)
            .pipe(
                catchError(error => {
                    console.error('Failed to fetch all currencies:', error);
                    return throwError(() => new Error('Unable to fetch all currencies. Please try again later.'));
                })
            );
    }

    /**
     * Get a specific currency by code
     */
    getCurrency(code: string): Observable<Currency> {
        return this.http.get<GetCurrencyResponse>(`${this.baseUrl}/currencies/${code}`)
            .pipe(
                catchError(error => {
                    console.error(`Failed to fetch currency ${code}:`, error);
                    return throwError(() => new Error(`Unable to fetch currency ${code}. Please try again later.`));
                })
            );
    }

    /**
     * Create a new currency
     */
    createCurrency(request: CreateCurrencyRequest): Observable<Currency> {
        return this.http.post<Currency>(`${this.baseUrl}/currencies`, request)
            .pipe(
                catchError(error => {
                    console.error('Failed to create currency:', error);
                    return throwError(() => new Error('Unable to create currency. Please try again later.'));
                })
            );
    }

    /**
     * Update currency status
     */
    updateCurrencyStatus(code: string, active: boolean): Observable<any> {
        return this.http.put(`${this.baseUrl}/currencies/${code}/status`, { active })
            .pipe(
                catchError(error => {
                    console.error(`Failed to update currency status for ${code}:`, error);
                    return throwError(() => new Error(`Unable to update currency status for ${code}. Please try again later.`));
                })
            );
    }

    /**
     * Initialize default currencies
     */
    initializeDefaultCurrencies(): Observable<string> {
        return this.http.post<InitializeDefaultCurrenciesResponse>(`${this.baseUrl}/currencies/initialize`, {})
            .pipe(
                catchError(error => {
                    console.error('Failed to initialize default currencies:', error);
                    return throwError(() => new Error('Unable to initialize default currencies. Please try again later.'));
                })
            );
    }

    /**
     * Get exchange rates for multiple currencies
     */
    getExchangeRates(baseCurrency: string, targetCurrencies: string[]): Observable<ExchangeRate[]> {
        const request: BatchExchangeRateRequest = {
            baseCurrency,
            targetCurrencies
        };

        return this.http.post<BatchExchangeRatesResponse>(`${this.baseUrl}/exchange-rates/batch`, request)
            .pipe(
                catchError(error => {
                    console.error('Failed to fetch exchange rates:', error);
                    return throwError(() => new Error('Unable to fetch exchange rates. Please try again later.'));
                })
            );
    }

    /**
     * Get exchange rate between two currencies
     */
    getExchangeRate(fromCurrency: string, toCurrency: string): Observable<ExchangeRate> {
        return this.http.get<GetExchangeRateResponse>(`${this.baseUrl}/exchange-rates/${fromCurrency}/${toCurrency}`)
            .pipe(
                catchError(error => {
                    console.error(`Failed to fetch exchange rate from ${fromCurrency} to ${toCurrency}:`, error);
                    return throwError(() => new Error(`Unable to fetch exchange rate from ${fromCurrency} to ${toCurrency}. Please try again later.`));
                })
            );
    }

    /**
     * Get latest exchange rate between two currencies
     */
    getLatestExchangeRate(fromCurrency: string, toCurrency: string): Observable<ExchangeRate> {
        return this.http.get<GetLatestExchangeRatesResponse>(`${this.baseUrl}/exchange-rates/latest/${fromCurrency}/${toCurrency}`)
            .pipe(
                catchError(error => {
                    console.error(`Failed to fetch latest exchange rate from ${fromCurrency} to ${toCurrency}:`, error);
                    return throwError(() => new Error(`Unable to fetch latest exchange rate from ${fromCurrency} to ${toCurrency}. Please try again later.`));
                })
            );
    }

    /**
     * Convert currency amount
     */
    convertCurrency(request: ConvertCurrencyRequest): Observable<ConvertCurrencyResponse> {
        return this.http.post<ConvertCurrencyResponse>(`${this.baseUrl}/exchange-rates/convert`, request)
            .pipe(
                catchError(error => {
                    console.error('Failed to convert currency:', error);
                    return throwError(() => new Error('Unable to convert currency. Please try again later.'));
                })
            );
    }

    /**
     * Refresh exchange rates from external source
     */
    refreshExchangeRates(): Observable<string> {
        return this.http.post<RefreshExchangeRatesResponse>(`${this.baseUrl}/exchange-rates/refresh`, {})
            .pipe(
                catchError(error => {
                    console.error('Failed to refresh exchange rates:', error);
                    return throwError(() => new Error('Unable to refresh exchange rates. Please try again later.'));
                })
            );
    }

    /**
     * Helper method to format currency amount with symbol
     */
    formatCurrency(amount: number, currency: Currency): string {
        const symbol = currency.symbol || currency.code || '';
        const decimalPlaces = currency.decimalPlaces || 2;
        const formattedAmount = amount.toFixed(decimalPlaces);
        return `${symbol}${formattedAmount}`;
    }

    /**
     * Format currency amount using internationalization (Intl.NumberFormat)
     * @param amount - The amount to format
     * @param currencyCode - The currency code (e.g., 'USD', 'EUR', 'JPY')
     * @param locale - Optional locale override, defaults to user's browser language
     * @returns Formatted currency string according to locale
     */
    formatCurrencyIntl(amount: number, currencyCode: string, locale?: string): string {
        if (amount === null || amount === undefined) {
            return '';
        }

        try {
            // Use provided locale or user's browser language preference, fallback to 'en-US' on server-side
            const userLocale = locale || (typeof navigator !== 'undefined' ? navigator.language : 'en-US');

            const formatter = new Intl.NumberFormat(userLocale, {
                style: 'currency',
                currency: currencyCode,
                // TODO: Make it so that the minimumFractionDigits are obtained from the API
                minimumFractionDigits: currencyCode === 'JPY' ? 0 : 2,
            });

            return formatter.format(amount);
        } catch (error) {
            console.error('Error formatting currency with Intl.NumberFormat:', error);
            // Fallback to simple formatting if Intl.NumberFormat fails
            const fixedAmount = amount.toFixed(currencyCode === 'JPY' ? 0 : 2);
            return `${currencyCode} ${fixedAmount}`;
        }
    }

    /**
     * Helper method to get currency display name
     */
    getCurrencyDisplayName(currency: Currency): string {
        return currency.name || currency.code || 'Unknown Currency';
    }

    /**
     * Helper method to check if a currency is active
     */
    isCurrencyActive(currency: Currency): boolean {
        return currency.active === true;
    }

    /**
     * Helper method to convert amount using exchange rate
     */
    calculateConvertedAmount(amount: number, exchangeRate: ExchangeRate): number {
        if (!exchangeRate.rate) {
            throw new Error('Invalid exchange rate');
        }
        return amount * exchangeRate.rate;
    }

    /**
     * Helper method to get exchange rate display string
     */
    getExchangeRateDisplay(exchangeRate: ExchangeRate): string {
        const from = exchangeRate.fromCurrency || '';
        const to = exchangeRate.toCurrency || '';
        const rate = exchangeRate.rate || 0;
        return `1 ${from} = ${rate.toFixed(4)} ${to}`;
    }

    /**
     * Get the list of supported base currencies
     */
    getSupportedBaseCurrencies(): Observable<Currency[]> {
        return this.http.get<Currency[]>(`${this.baseUrl}/currencies/base`)
            .pipe(
                catchError(error => {
                    console.error('Failed to fetch supported base currencies:', error);
                    return throwError(() => new Error('Unable to fetch supported base currencies. Please try again later.'));
                })
            );
    }
}
