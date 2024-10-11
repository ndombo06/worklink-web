import { ShiftsDirectoratesComponent } from 'src/app/admin/shifts/shifts-directorates/shifts-directorates.component';
import { ShiftsLocationsComponent } from './../../admin/shifts/shifts-locations/shifts-locations.component';
import { AgencyReportingListComponent } from './agency-reporting-list/agency-reporting-list.component';
import { AgencyClosedShiftComponent } from './agency-closed-shift/agency-closed-shift.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { TrainingInvoiceListComponent } from './physical-training/training-invoice-list/training-invoice-list.component';

const routes: Routes = [
  { path: 'agency', component: AgencyReportingListComponent },
  // { path: 'client', component: ShiftsLocationsComponent },
  // { path: 'flexi-worker', component: ShiftsDirectoratesComponent },
  { path: 'closed-shift', component: AgencyClosedShiftComponent },
  { path: 'physical-trainings', component: TrainingInvoiceListComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AgencyReportingRoutingModule { }
