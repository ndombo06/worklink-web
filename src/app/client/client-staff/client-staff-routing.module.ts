import { NgModule } from "@angular/core";
import { Routes, RouterModule } from "@angular/router";
import { UserDetailsComponent } from "src/app/admin/staff/user-details/user-details.component";
import { ClientPermissionsComponent } from "./client-permissions/client-permissions.component";
import { ClientUsersComponent } from "./client-users/client-users.component";

const routes: Routes = [
    { path: '', redirectTo: 'users', pathMatch: 'full'},
    { path: 'users', component: ClientUsersComponent },
    { path: 'user/info/:id', component: UserDetailsComponent },
    { path: 'permissions', component: ClientPermissionsComponent }
]

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule]
  })
  export class ClientStaffRoutingModule { }