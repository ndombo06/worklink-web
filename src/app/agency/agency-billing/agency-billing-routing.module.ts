import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ClientBillsComponent } from './client-bills/client-bills.component';
import { InvoiceNotesComponent } from './invoice-notes/invoice-notes.component';
import {
  InvoiceComponent as In,
  InvoiceComponent,
} from './invoice/invoice.component';
import { MyBillingComponent } from 'src/app/client/client-billing/my-billing/my-billing.component';
// import { InvoiceComponent } from 'src/app/client/client-billing/invoice/invoice.component';
import { TrainingInvoiceListComponent } from './physical-training/training-invoice-list/training-invoice-list.component';
import { NewTrainingsInvoice } from './physical-training/new-traininings-invoice/new-traininings-invoice.component';
import { MyTransactionsComponent } from 'src/app/client/client-billing/my-transactions/my-transactions.component';

const routes: Routes = [
  { path: 'agency', component: MyBillingComponent },
  { path: 'my-transactions', component: MyTransactionsComponent },
  { path: 'invoice/:invoiceId', component: In },
  { path: 'invoice/my-bills/:invoiceId', component: InvoiceComponent },

  { path: 'training-billing', component: TrainingInvoiceListComponent },
  { path: 'new-trainings-invoice', component: NewTrainingsInvoice },

  { path: 'client-billing', component: ClientBillsComponent },
  { path: 'invoice-notes', component: InvoiceNotesComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AgencyBillingRoutingModule {}
