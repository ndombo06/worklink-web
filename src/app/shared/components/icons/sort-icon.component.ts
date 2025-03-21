import { Component, Input } from '@angular/core';

@Component({
    selector: 'app-sort-icon',
    template: `
        @if(sortBy === column && directionAsc){<i class="fa fa-caret-up text-success"></i>}
        @if(sortBy === column && !directionAsc){<i class="fa fa-caret-down text-success"></i>}
        @if(sortBy !== column){<i class="fa fa-caret-down text-disabled"></i>}
    `
})
export class SortIconComponent {
    @Input() sortBy!: string;
    @Input() column!: string;
    @Input() directionAsc: boolean = true;
}
