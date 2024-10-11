import { BookWorkersComponent } from './book-workers/book-workers.component';
import { WorkersListComponent } from './../../admin/workers/workers-list/workers-list.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { WorkerDetailsComponent } from 'src/app/admin/workers/worker-details/worker-details.component';

const routes: Routes = [
  { path: 'list', component: WorkersListComponent },
  { path: 'info/:id/:agencyId', component: WorkerDetailsComponent },
  { path: 'directly-book', component: BookWorkersComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ClientWorkersRoutingModule { }
