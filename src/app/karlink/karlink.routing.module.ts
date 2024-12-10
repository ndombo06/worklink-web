import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'booking-manager',
    loadChildren: () =>
      import('./booking-manager/booking-manager.module').then(
        (m) => m.BookingManagerModule
      ),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class KarlinkRoutingModule {}
