import { NgxPaginationModule } from 'ngx-pagination';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AgenciesRoutingModule } from './agencies-routing.module';
import { AgenciesListComponent } from './agencies-list/agencies-list.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedComponentsModule } from 'src/app/shared/components/shared-components.module';
import { PhoneInputComponent } from 'src/app/shared/components/phone-input/phone-input.component';


@NgModule({
  declarations: [AgenciesListComponent],
  imports: [
    CommonModule,
    AgenciesRoutingModule,
    ReactiveFormsModule,
    NgxPaginationModule,
    FormsModule,
    SharedComponentsModule,
    PhoneInputComponent
  ]
})
export class AgenciesModule { }
