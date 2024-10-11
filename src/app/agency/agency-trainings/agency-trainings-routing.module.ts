
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AgencyTrainingsListComponent } from './agency-training-list/agency-trainings-list.component';
import { NewTrainingComponent } from './new-training/new-training.component';
import { ApproveTrainingComponent } from './approve-training/approve-training.component';
import { TrainingsReportsComponent } from './offered-reports/trainings-report.component';
import { TrainingFeedbackComponent } from './feeback/training-feedback.component';

const routes: Routes = [
  { path: 'list/:manager', component: AgencyTrainingsListComponent },
  { path: 'list/report/:manager', component: TrainingsReportsComponent },
  { path: 'feedback/:id', component: TrainingFeedbackComponent },
  { path: 'new/:manager', component: NewTrainingComponent },
  { path: 'approve/:id', component: ApproveTrainingComponent },
  // { path: 'edit/:id', component: EditTrainingComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AgencyTrainingsRoutingModule { }
