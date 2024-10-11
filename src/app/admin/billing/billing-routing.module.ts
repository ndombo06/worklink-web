import { DebitNotesComponent } from './debit-notes/debit-notes.component';
import { AgencyBillingComponent } from './agency-billing/agency-billing.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { VatRateComponent } from './vat-rate/vat-rate.component';
import { InvoiceComponent } from 'src/app/agency/agency-billing/invoice/invoice.component';

const routes: Routes = [
  { path: '', redirectTo: 'agency', pathMatch: 'full' },
  { path: 'agency', component: AgencyBillingComponent },
  { path: 'invoicing/:invoiceId', component: InvoiceComponent },

  { path: 'debit-notes', component: DebitNotesComponent },
  { path: 'vat-rate', component: VatRateComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BillingRoutingModule { }
