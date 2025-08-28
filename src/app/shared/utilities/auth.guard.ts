import { ToastrService } from 'ngx-toastr';
import { AuthService } from './../services/auth.service';
import { Injectable } from '@angular/core';
import {
    ActivatedRouteSnapshot,
    RouterStateSnapshot,
    UrlTree,
    Router,
} from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { StorageService } from '../services/storage.service';
import Cookies from 'js-cookie';
@Injectable({
    providedIn: 'root',
})
export class AuthGuard {
    constructor(
        private authService: AuthService,
        private storageService: StorageService,
        public router: Router,
        private toast: ToastrService
    ) { }

    async canActivate(
        route: ActivatedRouteSnapshot,
        state: RouterStateSnapshot
    ): Promise<boolean | UrlTree> {
        const url: string = state.url;
        let currentUrl = window.location.pathname;

        const redirected = route.queryParams['redirected'] === 'true';
        if (redirected) {
            await this.transferAuth();
            const urlTree = this.router.createUrlTree([], {
                queryParams: { redirected: null },
                queryParamsHandling: 'merge',
            });
            this.router.navigateByUrl(urlTree, { replaceUrl: true });
        }

        if (this.authService.isLoggedIn !== true) {
            this.toast.error('Access not allowed!');
            this.router.navigateByUrl('/login');
        } else if (
            currentUrl !== '/login' &&
            !currentUrl.includes(this.authService.getUserType())
        ) {
            this.toast.error('Access To Portal not allowed!');
            // this.authService.doLogout();
            this.router.navigateByUrl('/login');
        }
        // else if (currentUrl !== '/login' && !currentUrl.includes(this.authService.getUserType())) {

        //   if (this.jwtService.hasExpired(this.jwt));

        //   this.authService.doLogout();
        //   this.router.navigateByUrl('/login');
        // }
        else {
            return true;
        }

        console.warn(
            currentUrl,
            this.authService.getUserType(),
            currentUrl.includes(this.authService.getUserType())
        );
    }

    async transferAuth() {
        const cookies = this.getAuthCookies();

        // Store basic auth data from cookies
        localStorage.setItem(
            'access_token',
            this.storageService.encrypt(cookies.accessToken)
        );
        localStorage.setItem(
            'refresh_token',
            this.storageService.encrypt(cookies.refreshToken)
        );
        localStorage.setItem(
            'userType',
            this.storageService.encrypt(cookies.userType.toLowerCase())
        );
        localStorage.setItem(
            'display_name',
            this.storageService.encrypt(cookies.displayName)
        );
        localStorage.setItem(
            'agentId',
            this.storageService.encrypt(cookies.agentId)
        );
        localStorage.setItem(
            'agencyBaseCurrency',
            this.storageService.encrypt(cookies.agencyBaseCurrency)
        );

        // Fetch permissions from API instead of cookies
        const user: any = await lastValueFrom(
            this.authService.getLoggedInUser(cookies.accessToken)
        );

        // Store permissions from API response
        localStorage.setItem(
            'permissions',
            this.storageService.encrypt(JSON.stringify(user.roles[0].permissions))
        );

        this.clearAuthCookies();
    }

    getAuthCookies() {
        return {
            accessToken: Cookies.get('x_access_token'),
            refreshToken: Cookies.get('x_refresh_token'),
            userType: Cookies.get('x_user_type'),
            permissions: JSON.parse(/*Cookies.get('x_permissions') ||*/ '[]'),
            agentId: Cookies.get('x_agent_id'),
            displayName: Cookies.get('x_display_name'),
            agencyBaseCurrency: Cookies.get('x_agency_base_currency')
        };
    }

    clearAuthCookies() {
        Cookies.remove('x_access_token');
        Cookies.remove('x_refresh_token');
        Cookies.remove('x_user_type');
        Cookies.remove('x_permissions');
        Cookies.remove('x_agent_id');
        Cookies.remove('x_display_name');
        Cookies.remove('x_agency_base_currency');
    }
}
