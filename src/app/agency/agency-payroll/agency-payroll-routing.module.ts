import { NewPayslipsComponent } from './new-payslips/new-payslips.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PayslipsComponent } from './payslips/payslips.component';
import { ExpensesClaimedComponent } from './expenses-claimed/expenses-claimed.component';
import { RouterModule, Routes } from '@angular/router';
import { PayslipComponent } from './payslip/payslip.component';
import { PayAdviceComponent } from './pay-advice/pay-advice.component';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { WorkerPayAdvicesComponent } from './worker-pay-advices/worker-pay-advices.component';
import { PayrollSettingsComponent } from './payroll-settings/payroll-settings.component';
import { PayrollDetailsComponent } from './payslip/components/payroll-details/payroll-details.component';

const routes: Routes = [
  { path: '', component:PayslipsComponent },
  { path: 'expenses-claimed', component: ExpensesClaimedComponent },
  { path: 'new-payslips', component: NewPayslipsComponent },
  { path: 'pay-advice/:id/:workerId', component: PayAdviceComponent },
  { path: 'payslip/:id/:name', component: PayslipComponent },
  { path: 'payroll-settings', component: PayrollSettingsComponent },
  { path: 'payroll-details/:id', component: PayrollDetailsComponent },
  { path: 'worker-pay-advices', component: WorkerPayAdvicesComponent }
];

@NgModule({
  declarations: [],
  imports: [CommonModule,
    RouterModule.forChild(routes),
    FormsModule,
    MatIconModule,
    FormsModule,
    ReactiveFormsModule],
  exports: [RouterModule],

})
export class AgencyPayrollRoutingModule { }
