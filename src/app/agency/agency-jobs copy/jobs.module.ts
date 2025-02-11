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
import { ReportFormComponent } from './agency-jobs-list/components/report-form/report-form.component';
import { AgencyJobsListComponent } from './agency-jobs-list/agency-jobs-list.component';
import { AgencyLogsListComponent } from './agency-logs-list/agency-logs-list.component';
import { JobsTableComponent } from './agency-jobs-list/components/jobs-table/jobs-table.component';
import { LogsTableComponent } from './agency-logs-list/components/logs-table/logs-table.component';
import { DeepCleaningLogComponent } from './agency-logs-list/components/create-deep-cleaning-log/deep-cleaning-log.component';
import { TransportInfoModalComponent } from './agency-jobs-list/components/info-modal/transport-info-modal';
import {DriverInfoModalComponent} from './agency-logs-list/components/info-modal/driver-info-modal';
import { NgSelectModule } from '@ng-select/ng-select';
import { DeleteTransportModalComponent } from './agency-jobs-list/components/delete-transport/delete-transport-modal';
import { CreateCopyTransportJobComponent } from './create-transport-job/create-transport-job.component';
import { MatSliderModule } from '@angular/material/slider';
import { VehicleReturnComponent } from './agency-jobs-list/components/vehicle-return-form/vehicle-return-form.component';
import { VehicleHandOverComponent } from './agency-jobs-list/components/vehicle-handover-form/vehicle-handover-form.component';
import { VehicleCompletedComponent } from './agency-jobs-list/components/vehicle-completed-form/vehicle-completed-form.component';
import { HandOverComponent } from './agency-jobs-list/components/handover-modal/handover.component';
import { ReturnComponent } from './agency-jobs-list/components/return-modal/return.component';
import { CompleteComponent } from './agency-jobs-list/components/complete-modal/complete.component';
@NgModule({
  declarations: [AgencyJobsListComponent,  AgencyLogsListComponent,TransportInfoModalComponent,DriverInfoModalComponent,DeleteTransportModalComponent,
     JobsTableComponent, LogsTableComponent, DeepCleaningLogComponent,
       JobsFilterPipe, CreateCopyTransportJobComponent, ReportFormComponent, VehicleCompletedComponent, VehicleHandOverComponent, VehicleReturnComponent,HandOverComponent, ReturnComponent, CompleteComponent],
  imports: [
    CommonModule,
    JobsRoutingModule,
    ReactiveFormsModule,
    NgxPaginationModule,
    FormsModule,
    PipesModule,
    NgSelectModule,
    NgbModule,
    MatSliderModule,      // For Angular Material slider

  ],
  exports: [
    TransportInfoModalComponent,
    VehicleCompletedComponent,
    VehicleHandOverComponent,
    VehicleReturnComponent,
    DeleteTransportModalComponent,
    DriverInfoModalComponent,
    JobsTableComponent,
  ],
  providers: [DatePipe]
})
export class AgencyBookingsModule { }
