import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { PipesModule } from 'src/app/shared/pipes.module';
import { NewTrainingsComponent } from './tables/new-trainings/new-trainings.component';
import { ClosedTrainingsComponent } from './tables/closed-trainings/closed-trainings.component';
import { TrainingsFilterPipe } from './tables/trainings-filter.pipe';
import { NgSelectModule } from '@ng-select/ng-select';
import { TrainingsListComponent } from './training-list/trainings-list.component';
import { TrainingsRoutingModule } from './trainings-routing.module';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';


@NgModule({
  declarations: [
    TrainingsListComponent,
    NewTrainingsComponent,
    ClosedTrainingsComponent
  ],
  imports: [
    NgSelectModule,
    CommonModule,
    TrainingsRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    ReactiveFormsModule,
    MatSlideToggleModule,
    MatInputModule,
    PipesModule
  ],exports : [
    NewTrainingsComponent,
    ClosedTrainingsComponent,
  ],
  providers: [DatePipe]
})
export class TrainingsModule { }
