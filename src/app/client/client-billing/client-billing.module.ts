import { InvoiceFilterPipe } from './invoice-filter.pipe';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BillingFilterPipe } from './billing-filter.pipe';
import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

import { ClientBillingRoutingModule } from './client-billing-routing.module';
import { MyBillingComponent } from './my-billing/my-billing.component';
import { ClientBillsComponent } from './client-bills/client-bills.component';
import { InvoiceNotesComponent } from './invoice-notes/invoice-notes.component';
import { MatIconModule } from '@angular/material/icon';
// import { InvoiceComponent } from './invoice/invoice.component';
import { PipesModule } from 'src/app/shared/pipes.module';
import { MyTransactionsComponent } from './my-transactions/my-transactions.component';
import { DuePaymentsTableComponent } from './my-transactions/due-payments-table/due-payments-table.component';
import { PendingPayoutsTableComponent } from './my-transactions/pending-payouts-table/pending-payouts-table.component';
import { PaidPayoutsTableComponent } from './my-transactions/paid-payouts-table/paid-payouts-table.component';
import { InvoiceComponent } from './my-transactions/invoice/invoice.component';
import { PayoutInvoiceComponent } from './my-transactions/payout-invoice/payout-invoice.component';

@NgModule({
  declarations: [
    MyBillingComponent,
    ClientBillsComponent,
    InvoiceNotesComponent,
    BillingFilterPipe,
    InvoiceFilterPipe,
    MyTransactionsComponent,
    DuePaymentsTableComponent,
    PendingPayoutsTableComponent,
    PaidPayoutsTableComponent,
    InvoiceComponent,
    PayoutInvoiceComponent,
  ],
  imports: [
    CommonModule,
    ClientBillingRoutingModule,
    FormsModule,
    MatIconModule,
    FormsModule,
    ReactiveFormsModule,
    PipesModule,
  ],
  providers: [DatePipe],
})
export class ClientBillingModule {}
