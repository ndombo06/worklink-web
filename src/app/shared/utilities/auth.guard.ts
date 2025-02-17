import { ToastrService } from 'ngx-toastr';
import { AuthService } from './../services/auth.service';
import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree,
  Router,
} from '@angular/router';
import { Observable } from 'rxjs';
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
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ):
    | Observable<boolean | UrlTree>
    | Promise<boolean | UrlTree>
    | boolean
    | UrlTree {
    const url: string = state.url;
    let currentUrl = window.location.pathname;
    this.transferAuth();
    console.log('++++ isLoggedIn ++++', this.authService.isLoggedIn);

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

  transferAuth() {
    console.log('++++ Transferring Auth ++++');
    const cookies = this.getAuthCookies();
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
      'permissions',
      this.storageService.encrypt(cookies.permissions)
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
    };
  }

  clearAuthCookies() {
    Cookies.remove('x_access_token');
    Cookies.remove('x_refresh_token');
    Cookies.remove('x_user_type');
    Cookies.remove('x_permissions');
    Cookies.remove('x_agent_id');
    Cookies.remove('x_display_name');
  }
}
