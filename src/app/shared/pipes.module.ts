import { NgModule } from '@angular/core';
import { PermissionPipe } from './utilities/permission.pipe';
import { BaseCurrencyPipe } from './utilities/base-currency.pipe';
import { ContextualCurrencyPipe } from './utilities/contextual-currency.pipe';

@NgModule({
    declarations: [
        PermissionPipe,
        BaseCurrencyPipe,
        ContextualCurrencyPipe
    ],
    imports: [],
    exports: [
        PermissionPipe,
        BaseCurrencyPipe,
        ContextualCurrencyPipe
    ]
})
export class PipesModule { }
