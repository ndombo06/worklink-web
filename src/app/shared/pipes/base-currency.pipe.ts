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
                this.currentCurrency = currency;
            }
        );
    }

    ngOnDestroy(): void {
        if (this.currencySubscription) {
            this.currencySubscription.unsubscribe();
        }
    }

    transform(
        amount: number,
        decimalPlaces: number = 2
    ): string {
        if (amount === null || amount === undefined) {
            return '';
        }

        const fixedAmount = amount.toFixed(decimalPlaces);
        return `${fixedAmount} ${this.currentCurrency}`;
    }
}
