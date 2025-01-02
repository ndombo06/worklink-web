import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

import { AgencyTrainingsRoutingModule } from './agency-trainings-routing.module';
import { PipesModule } from 'src/app/shared/pipes.module';
import { AgencyTrainingsListComponent } from './agency-training-list/agency-trainings-list.component';
import { NewTrainingsComponent } from './tables/new-trainings/new-trainings.component';
import { AppliedTrainingsComponent } from './tables/applied-trainings/applied-trainings.component';
import { BookedTrainingsComponent } from './tables/booked-trainings/booked-trainings.component';
import { AwaitingTrainingsComponent } from './tables/awaiting-trainings/awaiting-trainings.component';
import { AuthorizedTrainingsComponent } from './tables/authorized-trainings/authorized-trainings.component';
import { ClosedTrainingsComponent } from './tables/closed-trainings/closed-trainings.component';
import { TrainingsFilterPipe } from './tables/trainings-filter.pipe';
import { NewTrainingComponent } from './new-training/new-training.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { ApproveTrainingComponent } from './approve-training/approve-training.component';
import { MatLegacySlideToggleModule as MatSlideToggleModule } from '@angular/material/legacy-slide-toggle';
import { MatLegacyInputModule as MatInputModule } from '@angular/material/legacy-input';
import { TrainingsReportsComponent } from './offered-reports/trainings-report.component';
import { TraininsgReportComponent } from './tables/trainings-report/trainings-report.component';
import { TrainingFeedbackComponent } from './feeback/training-feedback.component';


@NgModule({
  declarations: [AgencyTrainingsListComponent,
    NewTrainingsComponent,
    NewTrainingComponent,
    ApproveTrainingComponent,
    TrainingsReportsComponent,
    AppliedTrainingsComponent,
    TrainingsReportsComponent,
    TrainingFeedbackComponent,
    BookedTrainingsComponent,
    AwaitingTrainingsComponent,
    AuthorizedTrainingsComponent,
    TraininsgReportComponent,
    TrainingsFilterPipe,
    ClosedTrainingsComponent],
  imports: [
    CommonModule,
    AgencyTrainingsRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    ReactiveFormsModule,
    NgSelectModule,
    MatSlideToggleModule,
    MatInputModule,
    PipesModule
  ],exports : [
    ApproveTrainingComponent,
    NewTrainingsComponent,
    AppliedTrainingsComponent,
    BookedTrainingsComponent,
    AwaitingTrainingsComponent,
    AuthorizedTrainingsComponent,
    TraininsgReportComponent,
    ClosedTrainingsComponent
  ],
  providers: [DatePipe]
})
export class AgencyTrainingsModule { }
