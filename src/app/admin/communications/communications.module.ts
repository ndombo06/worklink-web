import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CommunicationsRoutingModule } from './communications-routing.module';
import { BroadcastComponent } from './broadcast/broadcast.component';
import {MatIconModule} from '@angular/material/icon'
import {MatLegacyCheckboxModule as MatCheckboxModule} from '@angular/material/legacy-checkbox';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PipesModule } from 'src/app/shared/pipes.module';


@NgModule({
  declarations: [BroadcastComponent],
  imports: [
    CommonModule,
    CommunicationsRoutingModule,
    MatIconModule,
    ReactiveFormsModule,
    MatCheckboxModule,
    FormsModule,
    PipesModule

  ]
})
export class CommunicationsModule { }
