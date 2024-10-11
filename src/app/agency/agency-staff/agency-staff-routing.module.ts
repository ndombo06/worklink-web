import { AgencyPermissionsComponent } from './agency-permissions/agency-permissions.component';
import { UserDetailsComponent } from './../../admin/staff/user-details/user-details.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { UsersListComponent } from './users-list/users-list.component';

const routes: Routes = [
  { path: '', redirectTo: 'users', pathMatch: 'full'},
  { path: 'users', component: UsersListComponent },
  { path: 'users/info/:id', component: UserDetailsComponent },
  { path: 'permissions', component: AgencyPermissionsComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AgencyStaffRoutingModule { }
