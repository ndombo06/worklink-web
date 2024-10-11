import { AssignmentCodesComponent } from './../../admin/rates-codes/assignment-codes/assignment-codes.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ClientAssignmentRatesComponent } from './assignment-rates/client-assignment-rates.component';

const routes: Routes = [
  { path: 'codes', component: AssignmentCodesComponent },
  { path: 'assignment-rates', component: ClientAssignmentRatesComponent },

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ClientRatesCodesRoutingModule { }
