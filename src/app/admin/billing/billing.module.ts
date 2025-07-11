import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

import { BillingRoutingModule } from './billing-routing.module';
import { AgencyBillingComponent } from './agency-billing/agency-billing.component';
import { DebitNotesComponent } from './debit-notes/debit-notes.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { VatRateComponent } from './vat-rate/vat-rate.component';
import { RatesCodesRoutingModule } from '../rates-codes/rates-codes-routing.module';
import { PipesModule } from 'src/app/shared/pipes.module';


@NgModule({
    declarations: [AgencyBillingComponent, DebitNotesComponent, VatRateComponent],
    imports: [
        CommonModule,
        BillingRoutingModule,
        ReactiveFormsModule,
        CommonModule,
        RatesCodesRoutingModule,
        ReactiveFormsModule,
        FormsModule,
        PipesModule
    ],
    providers: [DatePipe]
})
export class BillingModule { }
