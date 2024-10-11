
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { TrainingsListComponent } from './training-list/trainings-list.component';

const routes: Routes = [
  { path: 'list', component: TrainingsListComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TrainingsRoutingModule { }
