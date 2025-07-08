import { ShiftsModule } from './shifts/shifts.module';
import { SharedModule } from './../shared/shared.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminRoutingModule } from './admin-routing.module';
import { AdminContainerComponent } from './admin-container/admin-container.component';
import { AdminHomeComponent } from './admin-home/admin-home.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { MatDialogModule } from '@angular/material/dialog';
import { BackButtonComponent } from '../shared/components/back-button/back-button.component';


@NgModule({
    declarations: [AdminContainerComponent, AdminHomeComponent],
    imports: [
        NgSelectModule,
        CommonModule,
        AdminRoutingModule,
        SharedModule,
        ShiftsModule,
        MatDialogModule,
        BackButtonComponent
    ]
})
export class AdminModule { }
