import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InvoiceFilterPipe } from './invoice-filter.pipe';
import { BillingFilterPipe } from './billing-filter.pipe';

import { AgencyPayrollRoutingModule } from './agency-payroll-routing.module';
import { PayslipsComponent } from './payslips/payslips.component';
import { ExpensesClaimedComponent } from './expenses-claimed/expenses-claimed.component';
import { NewPayslipsComponent } from './new-payslips/new-payslips.component';
import { MatIconModule } from '@angular/material/icon';
import { PayslipComponent } from './payslip/payslip.component';
import { PayAdvicesComponent } from './payslip/components/pay-advices/pay-advices.component';
import { PaySlipsComponent } from './payslip/components/pay-slips/pay-slips.component';
import { ExpensesComponent } from './payslip/components/expenses/expenses.component';
import { PayrollDetailsComponent } from './payslip/components/payroll-details/payroll-details.component';
import { PayAdviceComponent } from './pay-advice/pay-advice.component';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { WorkerPayAdvicesComponent } from './worker-pay-advices/worker-pay-advices.component';
import { PayrollSettingsComponent } from './payroll-settings/payroll-settings.component';
import { PipesModule } from 'src/app/shared/pipes.module';


@NgModule({
  declarations: [PayslipsComponent, ExpensesClaimedComponent, NewPayslipsComponent, PayslipComponent,PayrollSettingsComponent,
     PayAdvicesComponent, PaySlipsComponent,
      ExpensesComponent,PayrollDetailsComponent,
       PayAdviceComponent,
      InvoiceFilterPipe, WorkerPayAdvicesComponent,
      BillingFilterPipe],
  imports: [
    CommonModule,
    AgencyPayrollRoutingModule,
    ReactiveFormsModule,
    MatIconModule,
    MatDatepickerModule,
    ReactiveFormsModule,
    FormsModule,
    PipesModule

  ]
})
export class AgencyPayrollModule { }
