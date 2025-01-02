import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SettingsRoutingModule } from './settings-routing.module';
import { LandingComponent } from './landing/landing.component';
import { ConfigAccountComponent } from './config-account/config-account.component';
import { PrivacyPolicyComponent } from './privacy-policy/privacy-policy.component';
import { VatComponent } from './vat/vat.component';
import {MatLegacySlideToggleModule as MatSlideToggleModule} from '@angular/material/legacy-slide-toggle';
import {MatLegacyInputModule as MatInputModule} from '@angular/material/legacy-input';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HmrcSettingsComponent } from './hmrc-settings/hmrc-settings.component';
import { PipesModule } from 'src/app/shared/pipes.module';
import { TrainingSettingsComponent } from './training-settings/training-settings.component';


@NgModule({
  declarations: [LandingComponent, ConfigAccountComponent, TrainingSettingsComponent,
    HmrcSettingsComponent, PrivacyPolicyComponent, VatComponent],
  imports: [
    CommonModule,
    SettingsRoutingModule,
    MatSlideToggleModule,
    MatInputModule,
    ReactiveFormsModule,
    FormsModule,
    PipesModule
  ]
})
export class SettingsModule { }
