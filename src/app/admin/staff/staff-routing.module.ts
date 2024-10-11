import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { RolesPermissionsComponent } from './role-permissions/role-permissions.component';
import { SystemUsersComponent } from './system-users/system-users.component';
import { UserDetailsComponent } from './user-details/user-details.component';

const routes: Routes = [
  { path: '', redirectTo: 'system-users', pathMatch: 'full' },
  { path: 'system-users', component: SystemUsersComponent },
  { path: 'system-user/info/:id', component: UserDetailsComponent },
  { path: 'role-permissions', component: RolesPermissionsComponent },
  
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StaffRoutingModule { }
