import { FlexiWorkerReportComponent } from './flexi-worker-report/flexi-worker-report.component';
import { ExpensesReportComponent } from './expenses-report/expenses-report.component';
import { ShiftAdjustmentReportComponent } from './shift-adjustment-report/shift-adjustment-report.component';
import { ClientReportComponent } from './client-report/client-report.component';
import { AgencyReportComponent } from './agency-report/agency-report.component';
import { NgModule, Component } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

const routes: Routes = [
  { path: 'agency', component: AgencyReportComponent },
  { path: 'client', component: ClientReportComponent },
  { path: 'flexi-worker', component: FlexiWorkerReportComponent },
  { path: 'expenses', component: ExpensesReportComponent},
  { path: 'shift-adjustment', component: ShiftAdjustmentReportComponent},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportingRoutingModule { }
