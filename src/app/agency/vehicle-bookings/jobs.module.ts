import { JobsFilterPipe } from './jobs-filter.pipe';
import { SafeUrl } from '@angular/platform-browser';
import { NgxPaginationModule } from 'ngx-pagination';
import { NgModule } from '@angular/core';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule, DatePipe } from '@angular/common';
import { JobsRoutingModule } from './jobs-routing.module';
import { ReactiveFormsModule } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { PipesModule } from 'src/app/shared/pipes.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { CreateVehicleBookingComponent } from './create-vehicle-booking/create-vehicle-booking.component';
import { MatSliderModule } from '@angular/material/slider';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { VehicleBookingsListComponent } from './vehicle-bookings-list/agency-jobs-list.component';
import { CompleteComponent } from './vehicle-bookings-list/components/complete-modal/complete.component';
// import { DeleteTransportModalComponent } from './vehicle-bookings-list/components/delete-transport/delete-transport-modal';
import { HandOverComponent } from './vehicle-bookings-list/components/handover-modal/handover.component';
import { TransportInfoModalComponent } from './vehicle-bookings-list/components/info-modal/transport-info-modal';
import { ReportFormComponent } from './vehicle-bookings-list/components/report-form/report-form.component';
import { ReturnComponent } from './vehicle-bookings-list/components/return-modal/return.component';
import { VehicleCompletedComponent } from './vehicle-bookings-list/components/vehicle-completed-form/vehicle-completed-form.component';
import { VehicleHandOverComponent } from './vehicle-bookings-list/components/vehicle-handover-form/vehicle-handover-form.component';
import { VehicleReturnComponent } from './vehicle-bookings-list/components/vehicle-return-form/vehicle-return-form.component';
import { AgencyJobsModule } from '../agency-jobs/jobs.module';
import { SortIconComponent } from 'src/app/shared/components/icons/sort-icon.component';
import { VehicleBookingsTableComponent } from './vehicle-bookings-list/components/jobs-table/vehicle-bookings-table.component';
import { SharedComponentsModule } from 'src/app/shared/components/shared-components.module';
import { PhoneInputComponent } from 'src/app/shared/components/phone-input/phone-input.component';
import { CountrySelectorComponent } from 'src/app/shared/components/country-selector/country-selector.component';
import { WebcamModule } from 'ngx-webcam';
import { VehicleBookingDeleteTransportModalComponent } from './vehicle-bookings-list/components/delete-transport/delete-transport-modal';
@NgModule({
    declarations: [VehicleBookingsListComponent, TransportInfoModalComponent, VehicleBookingDeleteTransportModalComponent,
        VehicleBookingsTableComponent, JobsFilterPipe, CreateVehicleBookingComponent, ReportFormComponent, VehicleCompletedComponent, VehicleHandOverComponent, VehicleReturnComponent, HandOverComponent, ReturnComponent, CompleteComponent],
    imports: [
        CommonModule,
        JobsRoutingModule,
        ReactiveFormsModule,
        NgxPaginationModule,
        ReactiveFormsModule,
        AgencyJobsModule,
        FormsModule,
        SharedComponentsModule,
        PipesModule,
        NgSelectModule,
        MatProgressBarModule,
        NgbModule,
        MatSliderModule,      // For Angular Material slider
        PhoneInputComponent,
        CountrySelectorComponent,
        WebcamModule
    ],
    exports: [
        TransportInfoModalComponent,
        VehicleCompletedComponent,
        VehicleHandOverComponent,
        VehicleReturnComponent,
        VehicleBookingDeleteTransportModalComponent,
        VehicleBookingsTableComponent,
        CompleteComponent
    ],
    providers: [DatePipe]
})
export class AgencyBookingsModule { }
