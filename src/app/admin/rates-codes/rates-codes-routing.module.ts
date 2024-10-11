import { AdminExpenseRatesComponent } from './expense-rates/admin-expense-rates.component';
import { ChargeRatesComponent } from './charge-rates/charge-rates.component';
import { AssignmentCodesComponent } from './assignment-codes/assignment-codes.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

const routes: Routes = [
  { path: 'codes', component: AssignmentCodesComponent },
  { path: 'charge-rates', component: ChargeRatesComponent },
  { path: 'expense-rates', component: AdminExpenseRatesComponent },

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RatesCodesRoutingModule { }
