import { InvoiceFilterPipe } from './invoice-filter.pipe';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BillingFilterPipe } from './billing-filter.pipe';
import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

import { AgencyBillingRoutingModule } from './agency-billing-routing.module';
import { ClientBillsComponent } from './client-bills/client-bills.component';
import { InvoiceNotesComponent } from './invoice-notes/invoice-notes.component';
import {MatIconModule} from '@angular/material/icon';
import { InvoiceComponent } from './invoice/invoice.component';
import { PipesModule } from 'src/app/shared/pipes.module';
import { AgencyTrainingBillComponent } from './physical-training/tables/agency-bill/agency-training-bill.component';
import { IndividualTrainingBillComponent } from './physical-training/tables/individual-bill/individual-training-bill.component';
import { TrainingInvoiceListComponent } from './physical-training/training-invoice-list/training-invoice-list.component';
import { NewTrainingsInvoice } from './physical-training/new-traininings-invoice/new-traininings-invoice.component';
import { AgencyTrainingsModule } from '../agency-trainings/agency-trainings.module';


@NgModule({
  declarations: [ ClientBillsComponent,
    InvoiceNotesComponent, BillingFilterPipe,
    AgencyTrainingBillComponent,
    TrainingInvoiceListComponent,
    IndividualTrainingBillComponent,
    NewTrainingsInvoice,
     InvoiceComponent, InvoiceFilterPipe],
  imports: [
    CommonModule,
    AgencyTrainingsModule,
    AgencyBillingRoutingModule,
    FormsModule,
    MatIconModule,
    FormsModule,
    ReactiveFormsModule,
    PipesModule
  ],
  providers: [ DatePipe]
})
export class AgencyBillingModule { }
