import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WorkerLeaveListComponent } from './worker-leave-list/worker-leave-list.component';
import { WorkerLeaveDetailsComponent } from './worker-leave-details/worker-leave-details.component';

const routes: Routes = [
  {
    path: '',
    component: WorkerLeaveListComponent
  },
  {
    path: 'details/:id',
    component: WorkerLeaveDetailsComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WorkerLeaveRoutingModule { }
