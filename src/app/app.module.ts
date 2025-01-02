import { ClientModule } from './client/client.module';
import { AgencyModule } from './agency/agency.module';
import { WorkerModule } from './worker/worker.module';
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';
import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations'
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { CommonModule } from '@angular/common';
import { ToastrModule } from 'ngx-toastr';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { LoadingBarHttpClientModule } from '@ngx-loading-bar/http-client';
import { LoadingBarRouterModule } from '@ngx-loading-bar/router';
import { MyInterceptor } from './shared/utilities/my-interceptor.interceptor';
import { NgxPaginationModule } from 'ngx-pagination';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';


import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { GuestModule } from './guest/guest.module';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';



/*
import {
	IgxTimePickerModule,
	IgxInputGroupModule,
	IgxIconModule
 } from "igniteui-angular";
 import { TimepickerDropdownComponent } from "./timepicker-dropdown/timepicker-dropdown.component";
  IgxTimePickerModule,
	  IgxInputGroupModule,
	  IgxIconModule,
*/

 @NgModule({ declarations: [
        AppComponent,
    ],
    exports: [],
    schemas: [],
    bootstrap: [AppComponent], imports: [BrowserModule,
        AppRoutingModule,
        CommonModule,
        BrowserAnimationsModule,
        ToastrModule.forRoot(),
        AdminModule,
        AuthModule,
        AgencyModule,
        WorkerModule,
        ClientModule,
        GuestModule,
        LoadingBarHttpClientModule,
        LoadingBarRouterModule,
        NgxPaginationModule,
        NgbModule,
        MatAutocompleteModule,
        MatIconModule,
        MatDialogModule,
        MatNativeDateModule,
        MatSlideToggleModule,
        BrowserModule], providers: [
        {
            provide: HTTP_INTERCEPTORS,
            useClass: MyInterceptor,
            multi: true
        },
        provideHttpClient(withInterceptorsFromDi())
    ] })
export class AppModule { }
