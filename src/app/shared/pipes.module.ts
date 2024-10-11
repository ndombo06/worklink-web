import { NgModule } from '@angular/core';
import { PermissionPipe } from './utilities/permission.pipe';

@NgModule({
    declarations: [
        PermissionPipe
    ],
    imports: [],
    exports: [
        PermissionPipe
    ]
})
export class PipesModule { }
