import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ShiftsModule } from './../../admin/shifts/shifts.module';
import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

import { ShiftsRoutingModule } from './shifts-routing.module';
import { ShiftsListComponent } from './shifts-list/shifts-list.component';
import { NewShiftComponent } from './new-shift/new-shift.component';
import { EditShiftComponent } from './edit-shift/edit-shift.component';
import { AppliedShiftComponent } from './applied-shift/applied-shift.component';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {MatLegacyFormFieldModule as MatFormFieldModule} from '@angular/material/legacy-form-field';



@NgModule({
  declarations: [ShiftsListComponent, NewShiftComponent, EditShiftComponent, AppliedShiftComponent],
  imports: [
    CommonModule,
    ShiftsRoutingModule,
    ShiftsModule,
    ReactiveFormsModule,
    NgSelectModule,
    FormsModule,
    MatDatepickerModule,
    MatFormFieldModule
  ],
  providers: [DatePipe]
})
export class ClientShiftsModule { }
