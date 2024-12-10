import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BookingManagerListComponent } from './booking-manager-list/booking-manager-list.component';

const routes: Routes = [
  { path: '', component: BookingManagerListComponent }, // Default path
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BookingManagerRoutingModule {}
