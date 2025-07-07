import { Pipe, PipeTransform, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { CurrencyService } from '../services/currency.service';

@Pipe({
    name: 'baseCurrency',
    pure: false, // Make it impure to react to currency changes
    standalone: false
})
export class BaseCurrencyPipe implements PipeTransform, OnDestroy {
    private currencySubscription: Subscription;
    private currentCurrency: string = 'USD';

    constructor(private currencyService: CurrencyService) {
        // Subscribe to currency changes
        this.currencySubscription = this.currencyService.getBaseCurrencyObservable().subscribe(
            (currency) => {
                this.currentCurrency = currency || 'USD';
            }
        );
    }

    ngOnDestroy(): void {
        if (this.currencySubscription) {
            this.currencySubscription.unsubscribe();
        }
    }

    transform(amount: number): string {
        if (amount === null || amount === undefined) {
            return '';
        }

        return this.currencyService.formatCurrencyIntl(amount, this.currentCurrency);
    }
}
