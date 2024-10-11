import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ClientWorkersRoutingModule } from './client-workers-routing.module';
import { BookWorkersComponent } from './book-workers/book-workers.component';


@NgModule({
  declarations: [BookWorkersComponent],
  imports: [
    CommonModule,
    ClientWorkersRoutingModule
  ]
})
export class ClientWorkersModule { }
