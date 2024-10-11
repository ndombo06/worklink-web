import { ClientAssignmentRatesComponent } from './assignment-rates/client-assignment-rates.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClientRatesCodesRoutingModule } from './client-rates-codes-routing.module';
import { ClientRatesFilterPipe } from './client-rates-filter.pipe';


@NgModule({
  declarations: [ClientAssignmentRatesComponent, ClientRatesFilterPipe],
  imports: [
    CommonModule,
    ClientRatesCodesRoutingModule,
    FormsModule,
    ReactiveFormsModule
  ]
})
export class ClientRatesCodesModule { }
