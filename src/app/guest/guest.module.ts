import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GuestRoutingModule } from './guest-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ApplyComponent } from './apply/apply.component';
import { WorkersRoutingModule } from '../admin/workers/workers-routing.module';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { TransportRequestFormComponent } from './transport-request-form/transport-request-form.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { AgencyJobsModule } from '../agency/agency-jobs/jobs.module';
import { GuestTransportsModule } from './transport/guest-transport.module';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule, MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';

@NgModule({
  declarations: [ApplyComponent,TransportRequestFormComponent],
  imports: [
    GuestTransportsModule,
    CommonModule,
    AgencyJobsModule,
    GuestRoutingModule,
    ReactiveFormsModule,
    CommonModule,
    WorkersRoutingModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatIconModule,
    MatAutocompleteModule,
    MatDialogModule,
    MatDatepickerModule,
    FormsModule,
    NgSelectModule


  ],  providers: [
    {provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: {appearance: 'fill'}}
  ]
})
export class GuestModule { }
