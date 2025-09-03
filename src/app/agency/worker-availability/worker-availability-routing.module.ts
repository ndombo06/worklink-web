import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WorkerAvailabilityComponent } from './worker-availability.component';

const routes: Routes = [
  {
    path: '',
    component: WorkerAvailabilityComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WorkerAvailabilityRoutingModule { }
