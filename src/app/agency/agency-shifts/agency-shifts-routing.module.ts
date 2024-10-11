import { ShiftsDirectoratesComponent } from 'src/app/admin/shifts/shifts-directorates/shifts-directorates.component';
import { ShiftsLocationsComponent } from './../../admin/shifts/shifts-locations/shifts-locations.component';
import { AgencyShiftsListComponent } from './agency-shifts-list/agency-shifts-list.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { NewShiftComponent } from 'src/app/client/shifts/new-shift/new-shift.component';
import { EditShiftComponent } from 'src/app/client/shifts/edit-shift/edit-shift.component';
import { CalendarComponent } from './calendar/calendar.component';

const routes: Routes = [
  { path: 'list', component: AgencyShiftsListComponent },
  { path: 'new', component: NewShiftComponent },
  { path: 'calendar', component: CalendarComponent },
  { path: 'edit/:id', component: EditShiftComponent },
  { path: 'locations', component: ShiftsLocationsComponent },
  { path: 'directorates', component: ShiftsDirectoratesComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AgencyShiftsRoutingModule { }
