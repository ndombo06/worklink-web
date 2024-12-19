import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookingManagerRoutingModule } from './booking-manager.routing.module';
import { BookingManagerListComponent } from './booking-manager-list/booking-manager-list.component';
@NgModule({
  declarations: [
    BookingManagerListComponent,
    //BookingManagerDetailsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    BookingManagerRoutingModule
  ]
})
export class BookingManagerModule {}
