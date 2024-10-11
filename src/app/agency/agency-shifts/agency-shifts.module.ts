import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ShiftsModule } from './../../admin/shifts/shifts.module';
import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

import { AgencyShiftsRoutingModule } from './agency-shifts-routing.module';
import { AgencyShiftsListComponent } from './agency-shifts-list/agency-shifts-list.component';
import { PipesModule } from 'src/app/shared/pipes.module';
import { CalendarComponent } from './calendar/calendar.component';
import { CalendarCreator } from 'src/app/shared/services/calendarCreator.service';


@NgModule({
  declarations: [AgencyShiftsListComponent, CalendarComponent],
  imports: [
    CommonModule,
    AgencyShiftsRoutingModule,
    ShiftsModule,
    ReactiveFormsModule,
    FormsModule,
    PipesModule
  ],
  providers: [DatePipe, CalendarCreator]
})
export class AgencyShiftsModule { }
