// back-button.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Location } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-back-button',
    imports: [CommonModule],
    template: `
    <div class="container-fluid" *ngIf="shouldShowBackButton">
        <div
      class="navigate-back d-flex align-items-center cursor-pointer text-primary-custom fs-large"
      (click)="goBack()"
      [class.disabled]="!canGoBack">
      <i class="fas fa-chevron-left mr-2"></i>
      <span>{{ buttonText }}</span>
    </div>
    </div>
  `,
    styles: [`
    .navigate-back {
      transition: all 0.2s ease;
    }

    .navigate-back:hover:not(.disabled) {
      cursor: pointer;
    }

    .navigate-back.disabled {
      opacity: 0.6;
      cursor: not-allowed;
      pointer-events: none;
    }

    .fas {
      font-size: inherit;
    }
  `]
})
export class BackButtonComponent implements OnInit, OnDestroy {
    buttonText: string = 'Go Back';
    canGoBack: boolean = false;
    shouldShowBackButton: boolean = true;
    private routerSubscription?: Subscription;

    constructor(
        private location: Location,
        private router: Router
    ) { }

    ngOnInit() {
        // Check if we can go back initially
        this.canGoBack = window.history.length > 1;

        // Check initial route
        this.updateBackButtonVisibility(this.router.url);

        // Subscribe to router events to update visibility
        this.routerSubscription = this.router.events
            .pipe(filter(event => event instanceof NavigationEnd))
            .subscribe((event: NavigationEnd) => {
                // Check if we should show back button for this route
                this.updateBackButtonVisibility(event.url);
            });
    }

    ngOnDestroy() {
        if (this.routerSubscription) {
            this.routerSubscription.unsubscribe();
        }
    }

    goBack() {
        if (this.canGoBack) {
            this.location.back();
        }
    }

    private updateBackButtonVisibility(url: string) {
        // Hide back button if the current route contains 'home'
        this.shouldShowBackButton = !url.toLowerCase().includes('/home');
    }
}
