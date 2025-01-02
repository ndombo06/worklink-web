import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GuestRoutingModule } from './guest-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ApplyComponent } from './apply/apply.component';
import { MAT_LEGACY_FORM_FIELD_DEFAULT_OPTIONS as MAT_FORM_FIELD_DEFAULT_OPTIONS, MatLegacyFormFieldModule as MatFormFieldModule } from '@angular/material/legacy-form-field';
import { WorkersRoutingModule } from '../admin/workers/workers-routing.module';
import { MatLegacyChipsModule as MatChipsModule } from '@angular/material/legacy-chips';
import { MatIconModule } from '@angular/material/icon';
import { MatLegacyAutocompleteModule as MatAutocompleteModule } from '@angular/material/legacy-autocomplete';
import { MatLegacyDialogModule as MatDialogModule } from '@angular/material/legacy-dialog';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { TransportRequestFormComponent } from './transport-request-form/transport-request-form.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { MatLegacySliderModule as MatSliderModule } from '@angular/material/legacy-slider';
import { AgencyJobsModule } from '../agency/agency-jobs/jobs.module';
import { GuestTransportsModule } from './transport/guest-transport.module';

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
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatAutocompleteModule,
    MatDialogModule,
    MatDatepickerModule,
    FormsModule,
    NgSelectModule,
    MatSliderModule,
    

  ],  providers: [ 
    {provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: {appearance: 'fill'}}
  ]
})
export class GuestModule { }
