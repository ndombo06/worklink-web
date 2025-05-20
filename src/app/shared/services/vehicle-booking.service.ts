import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, forkJoin, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { AuthService } from './auth.service';
import { StorageService } from './storage.service';
import { EmailType } from '../models/email-type.enum';
@Injectable({
    providedIn: 'root',
})
export class VehicleBookingService {

    userType: string;
    base_url: string = environment.API_url + environment.coreService + '/api/v1';

    constructor(private http: HttpClient,
        private authService: AuthService,
        private storageService: StorageService,

    ) {
        this.userType = this.authService.getUserType();
    }

    // Fetch parameters from localStorage
    private getParamsFromStorage(): { agencyId: string; page: string; size: string; status: string; searchCriteria: string } {
        return {
            agencyId: localStorage.getItem('agencyId') || '1',
            page: localStorage.getItem('page') || '0',
            size: localStorage.getItem('size') || '25',
            searchCriteria: localStorage.getItem('searchCriteria') || '',
            status: localStorage.getItem('status') || '',
        };
    }

    // Fetch vehicle booking by ID
    getBookingById(id: number): Observable<any> {
        return this.http.get<any>(`${this.base_url}/vehicle-booking/${id}`);

    }

    getVehicleBookingById(bookingId: number): Observable<any> {
        return this.http.get<any>(`${this.base_url}/vehicle-booking/agency/1/0/20?bookingId=${bookingId}&statuses=BOOKED`);
    }


    // Fetch vehicle bookings dynamically
    getVehicleBookings(): Observable<any> {
        const params = this.getParamsFromStorage();
        let url = `${this.base_url}/${params.agencyId}/${params.page}/${params.size}`;

        // Append query parameters dynamically
        const queryParams: any = {};
        if (params.searchCriteria) queryParams.searchCriteria = params.searchCriteria;
        if (params.status) queryParams.status = params.status;

        // HTTP GET Request with query params
        return this.http.get<any>(url, { params: queryParams });
    }

    getVehicleStatusCounts(): Observable<{ [key: string]: number }> {
        const agencyId = localStorage.getItem('agencyId') || '1';
        const page = '1';
        const size = '1'; // Set size small as we only need counts.

        const statuses = ['BOOKED', 'RESERVED', 'AUTHORIZED', 'CANCELLED'];

        const requests = statuses.map((status) => {
            const params = new HttpParams().set('status', status);
            const url = `${this.base_url}/${agencyId}/${page}/${size}`;
            return this.http.get<any>(url, { params }).pipe(
                map((response) => ({
                    status,
                    count: response.totalElements || response.content.length || 0,
                }))
            );
        });






        // Combine all requests
        return forkJoin(requests).pipe(
            map((results) => {
                const counts: { [key: string]: number } = {};
                results.forEach((res) => {
                    counts[res.status] = res.count;
                });
                return counts;
            })
        );
    }
    getBookings(statuses, agencyId, page, size, start, end, searchCriteria, sortBy, directionAsc): Observable<any> {
         return this.http.get(`${this.base_url}/vehicle-booking/${page}/${size}?agencyId=${agencyId}&statuses=${statuses}&start=${start}&end=${end}&searchCriteria=${searchCriteria}&sortBy=${sortBy}&sortOrder=${ directionAsc?'ASC': 'DESC'}`);
    }

    getVehicleBookingsByStatus(status: string): Observable<any> {
        const agencyId = localStorage.getItem('agencyId') || '1';
        const page = '1'; // Default page
        const size = '25'; // Default page size

        const url = `${this.base_url}/vehicle-booking/agency/${agencyId}/${page}/${size}`;
        const params = { status }; // Pass status as query parameter

        return this.http.get<any>(url, { params });
    }

    returnVehicle(payload: any): Observable<any> {
        return this.http.put(`${this.base_url}/vehicle-booking/returnVehicle`, payload);
    }

    handoverVehicle(data: any): Observable<any> {
        return this.http.put(`${this.base_url}/vehicle-booking/handover`, data);
    }


    createBooking(data: any): Observable<any> {
        return this.http.post(`${this.base_url}/vehicle-booking/agency`, data);
    }

    updateBooking(data: any): Observable<any> {
        return this.http.put(`${this.base_url}/vehicle-booking`, data);
    }


    uploadSignature(formData: FormData): Observable<{ fileUrl: string }> {
        const apiUrl = `${this.base_url}/files/upload`;
        return this.http.post<{ fileUrl: string }>(apiUrl, formData);
    }


    uploadImage(formData: FormData): Observable<{ fileUrl: string }> {
        const apiUrl = `${this.base_url}/files/upload`;
        return this.http.post<{ fileUrl: string }>(apiUrl, formData);
    }

    // Upload damage images to the server
    uploadDamagedImages(formData: FormData): Observable<{ fileUrl: string[] }> {
        return this.http.post<{ fileUrl: string[] }>(`${this.base_url}/files/upload`, formData).pipe(
            catchError(this.handleError)
        );
    }

    // Handle HTTP errors
    private handleError(error: HttpErrorResponse) {
        console.error('Upload Error:', error);
        return throwError(() => new Error('Failed to upload damage images. Please try again.'));
    }


    getClientBookings(clientId: string,agencyId:number, page = 0, pageSize = 0) {

        if(this.userType=='agency' && agencyId==null){
            agencyId = this.storageService.decrypt(localStorage.getItem('agentId'));
        }else if(agencyId == undefined){
            agencyId = null;
        }

        return this.http.get<any>(`${this.base_url}/vehicle-booking/client/${clientId}/${page}/${pageSize}?agencyId=${agencyId??''}`);
    }

    rateClientForBooking(bookingId: string, data: any) {
        return this.http.post<any>(`${this.base_url}/vehicle-booking/client/rating/${bookingId}`, data);
    }

    /**
     * Resend a specific email type for a booking
     * @param bookingId The ID of the booking
     * @param emailType The type of email to resend
     * @returns Observable with the updated booking
     */
    resendBookingEmail(bookingId: number, emailType: EmailType): Observable<any> {
        return this.http.post<any>(`${this.base_url}/vehicle-booking/resend-email/${bookingId}/${emailType}`, {});
    }

    /**
     * Cancel a vehicle booking
     * @param bookingId The ID of the booking to cancel
     * @param cancelReason The reason for cancellation (required if within 48 hours of booking start)
     * @param cancelledByAgency Whether the cancellation was initiated by the agency (true) or client (false)
     * @returns Observable with the updated booking
     */
    cancelBooking(bookingId: number, cancelReason: string, cancelledByAgency: boolean): Observable<any> {
        return this.http.post<any>(
            `${this.base_url}/vehicle-booking/cancel/${bookingId}?reason=${cancelReason}&byAgency=${cancelledByAgency}`,
            {}
        );
    }

    /**
     * Record a payment for a vehicle booking invoice
     * @param invoiceId The ID of the invoice
     * @param paymentMethod The payment method used (CASH, CARD, BANK_TRANSFER, MOBILE_MONEY)
     * @param amount The amount paid
     * @param paymentReference Optional reference for the payment
     * @returns Observable with the updated invoice
     */
    recordInvoicePayment(invoiceId: number, paymentMethod: string, amount: number, paymentReference?: string): Observable<any> {
        return this.http.put<any>(
            `${this.base_url}/invoice/agency/acknowledge?invoiceId=${invoiceId}&amount=${amount}&payStatus=${paymentMethod}&paymentRef=${paymentReference || ''}`,
            {}
        );
    }

    /**
     * Record a deposit for a vehicle booking
     * @param bookingId The ID of the booking
     * @param depositAmount The amount of the deposit
     * @param paymentMethod The payment method used (CASH, CARD, BANK_TRANSFER, MOBILE_MONEY)
     * @param paymentReference Optional reference for the payment
     * @returns Observable with the deposit record
     */
    recordDeposit(bookingId: number, depositAmount: number, paymentMethod: string, paymentReference?: string): Observable<any> {
        const payload = {
            bookingId: bookingId,
            depositAmount: depositAmount,
            paymentMethod: paymentMethod,
            paymentReference: paymentReference || '',
            collectedBy: parseInt(localStorage.getItem('agentId') || '0'),
            collectedAt: new Date().toISOString(),
            notes: 'Deposit collected during vehicle handover'
        };

        return this.http.post<any>(`${this.base_url}/vehicle-booking/deposit`, payload);
    }
}
