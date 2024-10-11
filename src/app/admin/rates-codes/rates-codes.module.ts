import { AdminExpenseRatesComponent } from './expense-rates/admin-expense-rates.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RatesCodesRoutingModule } from './rates-codes-routing.module';
import { AssignmentCodesComponent } from './assignment-codes/assignment-codes.component';
import { ChargeRatesComponent } from './charge-rates/charge-rates.component';
import { PipesModule } from 'src/app/shared/pipes.module';


@NgModule({
  declarations: [AssignmentCodesComponent, ChargeRatesComponent, AdminExpenseRatesComponent],
  imports: [
    CommonModule,
    RatesCodesRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    PipesModule
  ]
})
export class RatesCodesModule { }
