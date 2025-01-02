import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StaffRoutingModule } from './staff-routing.module';
import { SystemUsersComponent } from './system-users/system-users.component';
import { RolesPermissionsComponent } from './role-permissions/role-permissions.component';
import { UserDetailsComponent } from './user-details/user-details.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AdminRolesComponent } from './role-permissions/components/agencies/admin_roles.component';
import { ClientRolesComponent } from './role-permissions/components/client/client_roles.component';
import { AgencyRolesComponent } from './role-permissions/components/worklink/agency_roles.component';
import { PermissionsTable } from './role-permissions/components/permissions-table/permissions-table.component';
import { PipesModule } from 'src/app/shared/pipes.module';
import { MatLegacyCheckboxModule as MatCheckboxModule } from '@angular/material/legacy-checkbox';



@NgModule({
  declarations: [SystemUsersComponent, RolesPermissionsComponent,AgencyRolesComponent,
    AdminRolesComponent, ClientRolesComponent, UserDetailsComponent,
    PermissionsTable
  ],
  imports: [
    CommonModule,
    StaffRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    PipesModule,
    MatCheckboxModule
  ],
  exports:[
    PermissionsTable
  ]
})
export class StaffModule { }
