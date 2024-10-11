import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReportingRoutingModule } from './reporting-routing.module';
import { AgencyReportComponent } from './agency-report/agency-report.component';
import { ClientReportComponent } from './client-report/client-report.component';
import { FlexiWorkerReportComponent } from './flexi-worker-report/flexi-worker-report.component';
import { ShiftAdjustmentReportComponent} from './shift-adjustment-report/shift-adjustment-report.component';
import { DebitNotesComponent } from './tables/debit-notes/debit-notes.component';
import { CreditNotesComponent } from './tables/credit-notes/credit-notes.component';
import { ClosedShiftComponent } from './tables/closed-shift/closed-shift.component';
import { ClosedShiftFilterPipe } from './closed-shift-filter.pipe';
import { BillingFilterPipe } from './billing-filter.pipe';
import { FormsModule } from '@angular/forms';
import { ExpensesReportComponent } from './expenses-report/expenses-report.component';

@NgModule({
  declarations: [AgencyReportComponent, BillingFilterPipe,ClientReportComponent, FlexiWorkerReportComponent, ExpensesReportComponent, ShiftAdjustmentReportComponent, DebitNotesComponent,CreditNotesComponent,ClosedShiftComponent,ClosedShiftFilterPipe],
  imports: [
    CommonModule,
    ReportingRoutingModule,
    FormsModule
  ],
  exports: [
    DebitNotesComponent,
    CreditNotesComponent,
    ClosedShiftComponent
  ]
})
export class ReportingModule { }
