import { CommonModule } from '@angular/common';
import {
    Component,
    computed,
    inject,
    input,
    DestroyRef,
    signal,
    OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { NgxPaginationModule } from 'ngx-pagination';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import StatsService from '../../services/stats.service';
import { VehicleBooking } from '../../types/api';
import { CurrencyResolutionService } from '../../services/currency-resolution.service';
import { PipesModule } from '../../pipes.module';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-upcoming-bookings-table',
    templateUrl: './upcoming-bookings-table.component.html',
    styleUrl: './upcoming-bookings-table.component.css',
    imports: [CommonModule, FormsModule, NgxPaginationModule, PipesModule],
    standalone: true,
})
export default class UpcomingBookingsTableComponent implements OnInit {
    currencyResolutionService = inject(CurrencyResolutionService)
    authService = inject(AuthService)
    statsService = inject(StatsService);
    private destroyRef = inject(DestroyRef);

    getUpcomingBookings = this.statsService.getUpcomingBookings;
    data = computed(() => this.getUpcomingBookings.value());
    error = computed(() => this.getUpcomingBookings.error());
    loading = computed(() => this.getUpcomingBookings.isLoading());

    upcomingBookingsTableClasses = input('', { alias: 'class' });

    // Search functionality
    searchTerm = signal('');
    private searchSubject = new Subject<string>();

    // Pagination configuration
    currentPage = signal(1);
    paginationId = 'upcoming-bookings-pagination';

    ngOnInit() {
        // Setup debounced search
        this.searchSubject
            .pipe(
                debounceTime(400), // Wait 400ms after last keystroke
                distinctUntilChanged(),
                takeUntilDestroyed(this.destroyRef)
            )
            .subscribe((term) => {
                this.searchTerm.set(term);
                this.updateSearchCriteria(term);
                this.goToPage(1); // Reset to first page when searching
            });
    }

    onSearchInput(event: Event) {
        const target = event.target as HTMLInputElement;
        this.searchSubject.next(target.value);
    }

    private updateSearchCriteria(searchCriteria: string) {
        this.statsService.upcomingBookingsParams.update((params) => ({
            ...params,
            searchCriteria,
        }));
    }

    onPageChange(page: number) {
        this.currentPage.set(page);
        this.statsService.upcomingBookingsParams.update((params) => ({
            ...params,
            page: page - 1, // API expects 0-based indexing
        }));
    }

    goToPage(page: number) {
        this.onPageChange(page);
    }

    getAmountFromInvoice(booking: VehicleBooking) {
        const invoice = booking.invoices?.[0];
        return invoice?.totalAmount;
    }

    // Computed properties for the template
    getBookings = computed(() => {
        const data = this.data();
        return data?.content || [];
    });

    getTotalItems = computed(() => {
        const data = this.data();
        return data?.totalElements || 0;
    });

    getPageSize = computed(() => {
        const params = this.statsService.upcomingBookingsParams();
        return params.size;
    });

    getShowingText = computed(() => {
        const data = this.data();
        const currentPage = this.currentPage();
        const pageSize = this.getPageSize();
        const totalItems = this.getTotalItems();

        if (!data || !data.content || data.content.length === 0) {
            return 'Showing 0 to 0 of 0 items';
        }

        const startItem = (currentPage - 1) * pageSize + 1;
        const endItem = Math.min(currentPage * pageSize, totalItems);

        return `Showing ${startItem} to ${endItem} of ${totalItems} items`;
    });
}
