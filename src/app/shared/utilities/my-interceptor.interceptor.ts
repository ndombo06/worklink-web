import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { AuthService } from './../services/auth.service';
import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse, HttpHeaders, HttpClient, HttpBackend } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { StorageService } from '../services/storage.service';
import { environment } from 'src/environments/environment';

@Injectable()
export class MyInterceptor implements HttpInterceptor {
    constructor(
        private authService: AuthService,
        private router: Router,
        private _http: HttpClient,
        private toast: ToastrService,
        private storageService: StorageService,
        handler: HttpBackend
    ) {
        this._http = new HttpClient(handler);
    }

    intercept(
        req: HttpRequest<unknown>,
        next: HttpHandler
    ): Observable<HttpEvent<unknown>> {
        const authToken = this.authService.getToken();

        // Clone the request to add modifications
        let modifiedReq = req;

        // Add agencyId to query params if conditions are met
        if (environment.isCarRental) {
            const encryptedUserType = localStorage.getItem('userType');
            const encryptedAgencyId = localStorage.getItem('agentId'); // Note: using 'agentId' as per login component

            if (encryptedUserType && encryptedAgencyId) {
                const userType = this.storageService.decrypt(encryptedUserType);
                const agencyId = this.storageService.decrypt(encryptedAgencyId);

                if (userType === 'agency' && agencyId) {
                    // Add agencyId to query parameters
                    const url = new URL(req.url, 'http://dummy.com');
                    url.searchParams.set('agencyId', agencyId);

                    // Reconstruct the URL
                    let newUrl = req.url;
                    if (req.url.includes('://')) {
                        // Absolute URL
                        newUrl = url.toString();
                    } else {
                        // Relative URL - just use pathname + search
                        newUrl = url.pathname + url.search;
                    }

                    console.log('++++ Modified URL with agencyId:', newUrl);
                    modifiedReq = req.clone({
                        url: newUrl
                    });
                }
            }
        }

        // Add Authorization header if authToken exists
        if (authToken) {
            modifiedReq = modifiedReq.clone({
                setHeaders: {
                    Authorization: 'Bearer ' + authToken,
                },
            });
            return next.handle(modifiedReq).pipe(
                catchError((error: HttpErrorResponse) => {
                    console.log(error);

                    if (error.status == 401) {
                        this.refreshAccessToken();
                    }
                    if (error.status == 400) {

                        this.toast.clear();
                        if (error.error.violations != null) {
                            for (let violation of error.error.violations) {
                                this.toast.warning(violation.message);
                            }
                        } else {
                            this.toast.error('Bad request');
                        }
                    }
                    if (error.status == 409) {
                        this.toast.clear();
                        this.toast.warning(error.error.message);
                    }
                    if (error.status == 0) {
                        this.toast.clear();
                        this.toast.error('Network Connection Failure');
                    }
                    else if (error.status == 404) {
                        this.toast.clear();
                        if (error.error.message != null && error.error.message != "") {
                            this.toast.warning(error.error.message);
                        } else {
                            this.toast.warning('This service is currently unavailable.')
                        }
                    } else if (error.status == 403) {
                        this.toast.clear();
                        this.toast.error('You are forbidden from accessing this resource')
                    } else if (error.status == 500) {
                        this.toast.clear();
                        if (error.error.message != null && error.error.message != "") {
                            this.toast.warning(error.error.message);
                        } else {
                            this.toast.error('Internal server error, please try later')
                        }
                    }

                    return throwError(error);
                })
            );
        } else {
            return next.handle(modifiedReq);
        }
    }

    refreshAccessToken() {
        this.authService.refreshToken(this.storageService.decrypt(localStorage.getItem('refresh_token')))
            .subscribe(data => {
                localStorage.setItem('access_token', this.storageService.encrypt(data.access_token));
                localStorage.setItem('refresh_token', this.storageService.encrypt(data.refresh_token));
            },
                err => {
                    this.toast.clear();
                    let toststatus = this.toast.findDuplicate('Session Expired.', 'Session Expired.', true, true);
                    if (toststatus?.toastRef?.componentInstance?.duplicatesCount == undefined)
                        this.toast.warning('Session Expired.');
                    this.authService.doLogout();
                }
            );
    }
}
