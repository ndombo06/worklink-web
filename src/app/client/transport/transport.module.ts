import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

import {MatDatepickerModule} from '@angular/material/datepicker';
import { ClientTransportListComponent } from './transport-list/transport.component';
import { ClosedTransportComponent } from './tables/closed-transport/closed-transport.component';
import { BookedTransportComponent } from './tables/booked-transport/booked-transport.component';
import { AwaitingTransportComponent } from './tables/awaiting-transport/awaiting-transport.component';
import { AuthorizedTransportComponent } from './tables/authorized-tranport/authorized-transport.component';
import { NewTransportComponent } from './tables/new-transport/new-transport.component';
import { TransportRoutingModule } from './transport-routing.module';
import { AgencyJobsModule } from 'src/app/agency/agency-jobs/jobs.module';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';




@NgModule({
  declarations: [ClientTransportListComponent, NewTransportComponent, ClosedTransportComponent, BookedTransportComponent, AwaitingTransportComponent, AuthorizedTransportComponent],
  imports: [
    CommonModule,
    AgencyJobsModule,
    TransportRoutingModule,
    ReactiveFormsModule,
    NgSelectModule,
    FormsModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatSlideToggleModule

  ],
  providers: [DatePipe]
})
export class ClientTransportsModule {}
