import { NgModule } from '@angular/core';
import { PermissionPipe } from './utilities/permission.pipe';
import { BaseCurrencyPipe } from './utilities/base-currency.pipe';

@NgModule({
    declarations: [
        PermissionPipe,
        BaseCurrencyPipe
    ],
    imports: [],
    exports: [
        PermissionPipe,
        BaseCurrencyPipe
    ]
})
export class PipesModule { }
