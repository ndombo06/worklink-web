import { Component, Input } from '@angular/core';

@Component({
    selector: 'app-sort-icon',
    template: `
        <i *ngIf="sortBy === column && directionAsc" class="fa fa-caret-up text-success"></i>
        <i *ngIf="sortBy === column && !directionAsc" class="fa fa-caret-down text-success"></i>
        <i *ngIf="sortBy !== column" class="fa fa-caret-down text-disabled"></i>
    `,
    standalone: false
})
export class SortIconComponent {
    @Input() sortBy!: string;
    @Input() column!: string;
    @Input() directionAsc: boolean = true;
}
