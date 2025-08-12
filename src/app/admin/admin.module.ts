import { ShiftsModule } from './shifts/shifts.module';
import { SharedModule } from './../shared/shared.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminRoutingModule } from './admin-routing.module';
import { AdminContainerComponent } from './admin-container/admin-container.component';
import { AdminHomeComponent } from './admin-home/admin-home.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { MatDialogModule } from '@angular/material/dialog';
import { BackButtonComponent } from '../shared/components/back-button/back-button.component';
import StatsOverviewComponent from '../shared/components/stats-overview/stats-overview.component';
import BookingsStats from '../shared/components/bookings-stats/bookings-stats.component';
import UpcomingBookingsTableComponent from '../shared/components/upcoming-bookings-table/upcoming-bookings-table.component';
import VehicleStatsComponent from '../shared/components/vehicle-stats/vehicle-stats.component';
import { BarChartComponent } from '../shared/components/chats/bar-chat/bar-chart.component';

@NgModule({
  declarations: [AdminContainerComponent, AdminHomeComponent],
  imports: [
    NgSelectModule,
    CommonModule,
    AdminRoutingModule,
    SharedModule,
    ShiftsModule,
    MatDialogModule,
    BackButtonComponent,
    StatsOverviewComponent,
    BookingsStats,
    UpcomingBookingsTableComponent,
    VehicleStatsComponent,
    BarChartComponent,
  ],
})
export class AdminModule {}
