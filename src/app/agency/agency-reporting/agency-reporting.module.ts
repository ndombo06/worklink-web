import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ReportingModule } from './../../admin/reporting/reporting.module';
import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

import { AgencyReportingRoutingModule } from './agency-reporting-routing.module';
import { AgencyReportingListComponent } from './agency-reporting-list/agency-reporting-list.component';
import { AgencyClosedShiftComponent } from './agency-closed-shift/agency-closed-shift.component';
import { AgencyTrainingBillComponent } from './physical-training/tables/agency-bill/agency-training-bill.component';
import { TrainingInvoiceListComponent } from './physical-training/training-invoice-list/training-invoice-list.component';
import { IndividualTrainingBillComponent } from './physical-training/tables/individual-bill/individual-training-bill.component';
import { PipesModule } from 'src/app/shared/pipes.module';

@NgModule({
  declarations: [AgencyReportingListComponent, AgencyClosedShiftComponent,
    AgencyTrainingBillComponent,
    TrainingInvoiceListComponent,
    IndividualTrainingBillComponent,],

  imports: [
    CommonModule,
    AgencyReportingRoutingModule,
    ReportingModule,
    PipesModule,
    ReactiveFormsModule,
    FormsModule
  ],
  providers: [
    DatePipe
  ]
})
export class AgencyReportingModule { }
