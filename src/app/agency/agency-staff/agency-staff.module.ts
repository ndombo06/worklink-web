import { ReactiveFormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AgencyStaffRoutingModule } from './agency-staff-routing.module';
import { UsersListComponent } from './users-list/users-list.component';
import { AgencyPermissionsComponent } from './agency-permissions/agency-permissions.component';
import { PermissionsTable } from 'src/app/admin/staff/role-permissions/components/permissions-table/permissions-table.component';
import { StaffModule } from 'src/app/admin/staff/staff.module';
import { PipesModule } from 'src/app/shared/pipes.module';


@NgModule({
  declarations: [UsersListComponent, AgencyPermissionsComponent],
  imports: [
    CommonModule,
    AgencyStaffRoutingModule,
    ReactiveFormsModule,
    StaffModule,
    PipesModule

  ]
})
export class AgencyStaffModule { }