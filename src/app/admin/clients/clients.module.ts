import { NgxPaginationModule } from 'ngx-pagination';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ClientsRoutingModule } from './clients-routing.module';
import { ClientsListComponent } from './clients-list/clients-list.component';
import { ClientUsersComponent } from './client-users/client-users.component';
import { ClientsServicesComponent } from './clients-services/clients-services.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PipesModule } from 'src/app/shared/pipes.module';
import { SharedComponentsModule } from 'src/app/shared/components/shared-components.module';


@NgModule({
    declarations: [ClientsListComponent, ClientUsersComponent, ClientsServicesComponent],
    imports: [
        CommonModule,
        ClientsRoutingModule,
        ReactiveFormsModule,
        NgxPaginationModule,
        FormsModule,
        PipesModule,
        SharedComponentsModule,
    ]
})
export class ClientsModule { }
