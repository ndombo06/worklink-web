import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SettingsRoutingModule } from './settings-routing.module';
import { LandingComponent } from './landing/landing.component';
import { ConfigAccountComponent } from './config-account/config-account.component';
import { TermsConditionsComponent } from './terms-conditions/terms-conditions.component';
import { PrivacyPolicyComponent } from './privacy-policy/privacy-policy.component';
import { VatComponent } from './vat/vat.component';
import {MatSlideToggleModule} from '@angular/material/slide-toggle';
import {MatInputModule} from '@angular/material/input';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AccountDetailsComponent } from './account-details/account-details.component';


@NgModule({
  declarations: [LandingComponent, ConfigAccountComponent, TermsConditionsComponent, PrivacyPolicyComponent, VatComponent, AccountDetailsComponent],
  imports: [
    CommonModule,
    SettingsRoutingModule,
    MatSlideToggleModule,
    MatInputModule,
    ReactiveFormsModule,
    FormsModule
  ]
})
export class SettingsModule { }
