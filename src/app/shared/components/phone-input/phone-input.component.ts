import { Component, input, OnInit, signal, ViewChild, ElementRef, HostListener, output, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { getCountryCallingCode, getCountries, type CountryCode, CountryCallingCode, parsePhoneNumberFromString, isValidPhoneNumber, formatIncompletePhoneNumber, AsYouType } from 'libphonenumber-js';
import { COUNTRY_NAMES } from './data';

type Country = {
    name: string;
    isoCode: CountryCode;
    dialCode: CountryCallingCode;
    flag: string;
};

type ValidationState = {
    isValid: boolean;
    formattedInput: string;
    errorMessage?: string;
};

@Component({
    selector: 'phone-input',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './phone-input.component.html',
    styleUrls: ['./phone-input.component.css'],
})
export class PhoneInputComponent implements OnInit {
    @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;

    // Data
    countries: Country[] = [];

    // Signals for reactive state
    selectedCountry = signal<Country | null>(null);
    phoneNumber = signal<string>('');
    searchTerm = signal<string>('');
    filteredCountries = signal<Country[]>([]);
    isDropdownOpen = signal<boolean>(false);
    validationState = signal<ValidationState>({ isValid: false, formattedInput: '' });

    // Computed signals
    formattedPhoneNumber = computed(() => this.validationState().formattedInput);

    // Inputs and Outputs
    defaultCountry = input<CountryCode>("ZW");
    phoneNumberChange = output<string>();
    validPhoneNumber = output<string | null>();
    validationStateChange = output<ValidationState>();

    constructor() {
        // Watch for changes in phone number or selected country and validate
        effect(() => {
            const phone = this.phoneNumber();
            const country = this.selectedCountry();
            this.validateAndFormatPhoneNumber(phone, country);
        });

        // Emit validation state changes
        effect(() => {
            this.validationStateChange.emit(this.validationState());
        });
    }

    ngOnInit(): void {
        this.countries = this.getCountriesList();
        this.filteredCountries.set(this.countries);

        // Set default country
        const defaultCountry = this.countries.find(
            (country) => country.isoCode === this.defaultCountry()
        );

        if (defaultCountry) {
            this.selectedCountry.set(defaultCountry);
        }
    }

    selectCountry(country: Country): void {
        this.selectedCountry.set(country);
        this.closeDropdown();
        // Re-validate with new country
        this.validateAndFormatPhoneNumber(this.phoneNumber(), country);
    }

    onPhoneNumberInput(event: Event): void {
        const input = event.target as HTMLInputElement;
        const value = input.value;
        this.phoneNumber.set(value);
        this.phoneNumberChange.emit(value);
    }

    private validateAndFormatPhoneNumber(phoneNumber: string, country: Country | null): void {
        if (!phoneNumber || !country) {
            this.validationState.set({
                isValid: false,
                formattedInput: phoneNumber || '',
                errorMessage: undefined
            });
            this.validPhoneNumber.emit(null);
            return;
        }

        try {
            // Format as user types - this will include country code when complete
            const asYouType = new AsYouType(country.isoCode);
            const formattedInput = asYouType.input(phoneNumber);

            // Parse and validate the complete number
            const parsedNumber = parsePhoneNumberFromString(phoneNumber, country.isoCode);

            if (parsedNumber && parsedNumber.isValid()) {
                // Use the international format for display (includes country code)
                this.validationState.set({
                    isValid: true,
                    formattedInput: parsedNumber.formatInternational(),
                    errorMessage: undefined
                });
                // Emit the E.164 format for form handling (e.g., +263772111222)
                this.validPhoneNumber.emit(parsedNumber.format('E.164'));
            } else {
                // For incomplete numbers, still show the AsYouType formatting
                this.validationState.set({
                    isValid: false,
                    formattedInput: formattedInput,
                    errorMessage: phoneNumber.length > 3 ? 'Invalid phone number format' : undefined
                });
                this.validPhoneNumber.emit(null);
            }
        } catch (error) {
            this.validationState.set({
                isValid: false,
                formattedInput: phoneNumber,
                errorMessage: 'Invalid phone number'
            });
            this.validPhoneNumber.emit(null);
        }
    }

    toggleDropdown(): void {
        this.isDropdownOpen.set(!this.isDropdownOpen());
        if (this.isDropdownOpen()) {
            // Focus search input when dropdown opens
            setTimeout(() => {
                this.searchInput?.nativeElement?.focus();
            }, 0);
        }
    }

    closeDropdown(): void {
        this.isDropdownOpen.set(false);
        this.searchTerm.set('');
        this.filteredCountries.set(this.countries);
    }

    onSearchChange(event: Event): void {
        const input = event.target as HTMLInputElement;
        const term = input.value.toLowerCase();
        this.searchTerm.set(term);

        if (!term) {
            this.filteredCountries.set(this.countries);
            return;
        }

        const filtered = this.countries.filter(country =>
            country.name.toLowerCase().includes(term) ||
            country.isoCode.toLowerCase().includes(term) ||
            country.dialCode.toString().includes(term)
        );

        this.filteredCountries.set(filtered);
    }

    @HostListener('document:click', ['$event'])
    onDocumentClick(event: Event): void {
        const target = event.target as HTMLElement;
        const dropdown = target.closest('.phone-input-dropdown');
        if (!dropdown) {
            this.closeDropdown();
        }
    }

    // Country utilities
    private getCountryFlag(countryIsoCode: string): string {
        const codePoints = countryIsoCode
            .toUpperCase()
            .split("")
            .map((char) => 127397 + char.charCodeAt(0));
        return String.fromCodePoint(...codePoints);
    }

    private getCountryName(countryCode: string): string {
        const upperCode = countryCode.toUpperCase();

        try {
            if (typeof Intl !== "undefined" && Intl.DisplayNames) {
                const displayName = new Intl.DisplayNames(["en"], {
                    type: "region",
                }).of(upperCode);
                if (displayName) {
                    return displayName;
                }
            }
        } catch (error) {
            console.warn(`Failed to get display name for country code ${countryCode}:`, error);
        }

        // Fallback to our static mapping
        return COUNTRY_NAMES[upperCode] || upperCode;
    }

    private getCountriesList(): Country[] {
        return getCountries()
            .map((country) => {
                try {
                    return {
                        name: this.getCountryName(country),
                        isoCode: country as CountryCode,
                        dialCode: getCountryCallingCode(country as CountryCode),
                        flag: this.getCountryFlag(country),
                    };
                } catch (error) {
                    console.warn(`Error creating country data for ${country}:`, error);
                    return null;
                }
            })
            .filter((c): c is Country => c !== null)
            .sort((a, b) => a.name.localeCompare(b.name));
    }
}
