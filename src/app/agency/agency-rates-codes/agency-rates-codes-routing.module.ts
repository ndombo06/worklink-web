import { TaxCodeRatesComponent } from './tax-code-rates/tax-code-rates.component';
import { ExpenseRatesComponent } from './expense-rates/expense-rates.component';
import { AssignmentRatesComponent } from './assignment-rates/assignment-rates.component';
import { AssignmentCodesComponent } from './../../admin/rates-codes/assignment-codes/assignment-codes.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

const routes: Routes = [
  { path: 'codes', component: AssignmentCodesComponent },
  { path: 'assignment-rates', component: AssignmentRatesComponent },
  { path: 'expense-rates', component: ExpenseRatesComponent },
  { path: 'tax-codes-rates', component: TaxCodeRatesComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AgencyRatesCodesRoutingModule { }
