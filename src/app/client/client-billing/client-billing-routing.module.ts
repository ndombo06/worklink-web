import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ClientBillsComponent } from './client-bills/client-bills.component';
import { InvoiceNotesComponent } from './invoice-notes/invoice-notes.component';
// import { InvoiceComponent } from './invoice/invoice.component';
import { MyBillingComponent } from './my-billing/my-billing.component';
import { InvoiceComponent } from 'src/app/agency/agency-billing/invoice/invoice.component';

const routes: Routes = [
  { path: 'client', component: MyBillingComponent },
  { path: 'invoice/:invoiceId', component: InvoiceComponent },
  { path: 'client-billing', component: ClientBillsComponent },
  { path: 'invoice-notes', component: InvoiceNotesComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ClientBillingRoutingModule { }
