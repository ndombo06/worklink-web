import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SettingsRoutingModule } from './settings-routing.module';
import { LandingComponent } from './landing/landing.component';
import { ConfigAccountComponent } from './config-account/config-account.component';
import { TermsConditionsComponent } from './terms-conditions/terms-conditions.component';
import { PrivacyPolicyComponent } from './privacy-policy/privacy-policy.component';
import { PipesModule } from 'src/app/shared/pipes.module';


@NgModule({
  declarations: [LandingComponent, ConfigAccountComponent, TermsConditionsComponent, PrivacyPolicyComponent],
  imports: [
    CommonModule,
    SettingsRoutingModule,
    PipesModule
  ]
})
export class SettingsModule { }
