import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { WorkerLeaveRoutingModule } from './worker-leave-routing.module';
import { WorkerLeaveListComponent } from './worker-leave-list/worker-leave-list.component';
import { WorkerLeaveDetailsComponent } from './worker-leave-details/worker-leave-details.component';

@NgModule({
  declarations: [
    WorkerLeaveListComponent,
    WorkerLeaveDetailsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    WorkerLeaveRoutingModule
  ]
})
export class WorkerLeaveModule { }
