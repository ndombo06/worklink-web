import { JobsFilterPipe } from './jobs-filter.pipe';
import { SafeUrl } from '@angular/platform-browser';
import { NgxPaginationModule } from 'ngx-pagination';
import { NgModule } from '@angular/core';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { JobsRoutingModule } from './jobs-routing.module';
import { ReactiveFormsModule } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { PipesModule } from 'src/app/shared/pipes.module';
import { AgencyJobsListComponent } from './agency-jobs-list/agency-jobs-list.component';
import { AgencyLogsListComponent } from './agency-logs-list/agency-logs-list.component';
import { JobsTableComponent } from './agency-jobs-list/components/jobs-table/jobs-table.component';
import { LogsTableComponent } from './agency-logs-list/components/logs-table/logs-table.component';
import { DeepCleaningLogComponent } from './agency-logs-list/components/create-deep-cleaning-log/deep-cleaning-log.component';
// import { VehicleComponent } from './vehicle/vehicle.component';
import { AddNewInventoryComponent } from './vehicle/view-vehicle/add-new-inventory/add-new-inventory.component';
import { TransportInfoModalComponent } from './agency-jobs-list/components/info-modal/transport-info-modal';
import { DriverInfoModalComponent } from './agency-logs-list/components/info-modal/driver-info-modal';
import { CreateTransportJobComponent } from 'src/app/client/transport/create-transport-job/create-transport-job.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { DeleteTransportModalComponent } from './agency-jobs-list/components/delete-transport/delete-transport-modal';
import { ViewVehicleComponent } from './vehicle/view-vehicle/view-vehicle.component';
import { AboutVehicleTabComponent } from './vehicle/view-vehicle/about-tab/view-vehicle-tab1.component';
import { VehicleTab2Component } from './vehicle/view-vehicle/document-tab/vehicle-documents-tab.component';
import { VehicleInventoryTabComponent } from './vehicle/view-vehicle/inventory-tab/vehicle-inventory-tab.component';
import { VehicleTab4Component } from './vehicle/view-vehicle/logs-tab/view-vehicle-tab4.component';
import { PhotosTabComponent } from './vehicle/view-vehicle/photos-tab/photos-tab.component';
import { SafeUrlPipe } from './vehicle/view-vehicle/add-new-inventory/safeUrl.pipe';
import { RatesTabComponent } from './vehicle/view-vehicle/rates-tab/rates-tab.component';
import { VehicleReportsTabComponent } from './vehicle/view-vehicle/vehicle-reports-tab/vehicle-reports-tab.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { RejectPopupComponent } from './vehicle/view-vehicle/reject-popup/reject-popup.component';
import { VehicleMakeSelectorComponent } from './vehicle/vehicle-make-selector/vehicle-make-selector.component';
import { LocationSelectorComponent } from './vehicle/location-selector/location-selector.component';
import { AgencySelectorComponent } from './vehicle/agency-selector/agency-selector.component';
import { DoorSelectorComponent } from './vehicle/doors-selector/doors-selector.component';
import { SeatSelectorComponent } from './vehicle/seats-selector/seats-selector.component';
import { WarningIconComponent } from './vehicle/warning-icon/warning-icon.component';
import { VehicleSelectorComponent } from './vehicle/vehicle-selector/vehicle-selector.component';
import { VehicleListComponent } from './vehicle/vehicle-list.component';
import { MultiLocationSelectorComponent } from './vehicle/multi-location-selector/multi-location-selector.component';
import { SharedComponentsModule } from 'src/app/shared/components/shared-components.module';
import { ImageCropperModule } from 'ngx-image-cropper';
import { PhoneInputComponent } from "../../shared/components/phone-input/phone-input.component";

@NgModule({
    declarations: [
        AgencyJobsListComponent,
        AgencyLogsListComponent,
        VehicleSelectorComponent,
        TransportInfoModalComponent,
        DriverInfoModalComponent,
        DeleteTransportModalComponent,
        JobsTableComponent,
        RatesTabComponent,
        LogsTableComponent,
        DeepCleaningLogComponent,
        VehicleListComponent,
        CreateTransportJobComponent,
        ViewVehicleComponent,
        AboutVehicleTabComponent,
        VehicleTab2Component,
        VehicleInventoryTabComponent,
        VehicleTab4Component,
        PhotosTabComponent,
        VehicleReportsTabComponent,
        JobsFilterPipe,
        SafeUrlPipe,
        AddNewInventoryComponent,
        RejectPopupComponent,
        VehicleMakeSelectorComponent,
        LocationSelectorComponent,
        AgencySelectorComponent,
        MultiLocationSelectorComponent,
        DoorSelectorComponent,
        SeatSelectorComponent,
        WarningIconComponent,
    ],
    imports: [
        CommonModule,
        JobsRoutingModule,
        ReactiveFormsModule,
        NgxPaginationModule,
        FormsModule,
        PipesModule,
        NgSelectModule,
        NgbModule, // Import NgbModule
        SharedComponentsModule, // Import SharedComponentsModule for SortIconComponent
        ImageCropperModule,
        PhoneInputComponent
    ],
    exports: [
        TransportInfoModalComponent,
        DeleteTransportModalComponent,
        PhotosTabComponent,
        AboutVehicleTabComponent,
        RatesTabComponent,
        DriverInfoModalComponent,
        VehicleTab2Component,
        VehicleInventoryTabComponent,
        VehicleTab4Component,
        VehicleReportsTabComponent,
        JobsTableComponent,
        VehicleSelectorComponent,
        CreateTransportJobComponent,
        DoorSelectorComponent,
        SeatSelectorComponent,
        WarningIconComponent,
        LocationSelectorComponent,
        AgencySelectorComponent,
    ],
    providers: [DatePipe, DecimalPipe],
})
export class AgencyJobsModule { }
