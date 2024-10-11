import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ClientUsersComponent } from './client-users/client-users.component';
import { ClientsListComponent } from './clients-list/clients-list.component';
import { ClientsServicesComponent } from './clients-services/clients-services.component';

const routes: Routes = [
  { path: '', redirectTo: 'list', pathMatch: 'full' },
  { path: 'list', component: ClientsListComponent },
  { path: 'users', component: ClientUsersComponent },
  { path: 'services', component: ClientsServicesComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ClientsRoutingModule { }
