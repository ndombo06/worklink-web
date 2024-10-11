import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClientPermissionsComponent } from './client-permissions/client-permissions.component';
import { ClientUsersComponent } from './client-users/client-users.component';
import { ClientStaffRoutingModule } from './client-staff-routing.module';
import { ReactiveFormsModule } from '@angular/forms';
import { StaffModule } from 'src/app/admin/staff/staff.module';
import { PipesModule } from 'src/app/shared/pipes.module';



@NgModule({
  declarations: [ClientPermissionsComponent, ClientUsersComponent],
  imports: [
    CommonModule,
    ClientStaffRoutingModule,
    ReactiveFormsModule,
    StaffModule,
    PipesModule
  ]
})
export class ClientStaffModule { }
