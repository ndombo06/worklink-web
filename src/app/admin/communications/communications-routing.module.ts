import { BroadcastComponent } from './broadcast/broadcast.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

const routes: Routes = [
  { path: '', redirectTo: 'broadcast', pathMatch: 'full' },
  { path: 'broadcast', component: BroadcastComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CommunicationsRoutingModule { }
