import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SettingsRoutingModule } from './settings-routing.module';
import { LandingComponent } from './landing/landing.component';
import { ConfigAccountComponent } from './config-account/config-account.component';
import { PrivacyPolicyComponent } from './privacy-policy/privacy-policy.component';
import { VatComponent } from './vat/vat.component';
import { TaxRateModalComponent } from './vat/tax-rate-modal/tax-rate-modal.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HmrcSettingsComponent } from './hmrc-settings/hmrc-settings.component';
import { PipesModule } from 'src/app/shared/pipes.module';
import { TrainingSettingsComponent } from './training-settings/training-settings.component';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { SharedModule } from 'src/app/shared/shared.module';
import { PhoneInputComponent } from 'src/app/shared/components/phone-input/phone-input.component';
import { CountrySelectorComponent } from 'src/app/shared/components/country-selector/country-selector.component';


@NgModule({
    declarations: [LandingComponent, ConfigAccountComponent, TrainingSettingsComponent,
        HmrcSettingsComponent, PrivacyPolicyComponent, VatComponent, TaxRateModalComponent],
    imports: [
        CommonModule,
        SettingsRoutingModule,
        MatSlideToggleModule,
        MatInputModule,
        ReactiveFormsModule,
        FormsModule,
        PipesModule,
        PhoneInputComponent,
        CountrySelectorComponent
    ]
})
export class SettingsModule { }
