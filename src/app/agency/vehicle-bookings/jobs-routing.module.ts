
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
 import { VehicleBookingsListComponent } from './vehicle-bookings-list/agency-jobs-list.component';
import { VehicleBookingsTableComponent } from './vehicle-bookings-list/components/jobs-table/vehicle-bookings-table.component';
const routes: Routes = [
  // { path: '', redirectTo: 'list', pathMatch: 'full' },
  { path: 'agency-list', component: VehicleBookingsListComponent },
  { path: 'applied/:id', component: VehicleBookingsTableComponent },


];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class JobsRoutingModule { }
