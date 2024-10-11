import { ReactiveFormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AgencyRatesCodesRoutingModule } from './agency-rates-codes-routing.module';
import { AssignmentRatesComponent } from './assignment-rates/assignment-rates.component';
import { ExpenseRatesComponent } from './expense-rates/expense-rates.component';
import { TaxCodeRatesComponent } from './tax-code-rates/tax-code-rates.component';
import { RatesFilterPipe } from 'src/app/agency/agency-rates-codes/rates-filter.pipe';
import { FormsModule } from '@angular/forms';
import { PipesModule } from 'src/app/shared/pipes.module';

@NgModule({
  declarations: [AssignmentRatesComponent, ExpenseRatesComponent, TaxCodeRatesComponent, RatesFilterPipe],
  imports: [
    CommonModule,
    AgencyRatesCodesRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    PipesModule
  ]
})
export class AgencyRatesCodesModule { }
