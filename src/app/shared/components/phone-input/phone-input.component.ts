import { Component, input, OnInit, signal, ViewChild, ElementRef, HostListener, output, computed, effect, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { getCountryCallingCode, getCountries, type CountryCode, CountryCallingCode, parsePhoneNumberFromString, isValidPhoneNumber, formatIncompletePhoneNumber, AsYouType } from 'libphonenumber-js';
import {
    COUNTRY_NAMES,
    detectCountryFromTimezone,
    detectCountryFromLanguage,
    detectCountryFromIP,
    detectCountryFromIPFallback,
    Country as CountryType
} from '../../util/country-utils';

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
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PhoneInputComponent),
            multi: true
        }
    ]
})
export class PhoneInputComponent implements OnInit, ControlValueAccessor {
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
    isDetectingCountry = signal<boolean>(false);

    // Computed signals
    formattedPhoneNumber = computed(() => this.validationState().formattedInput);

    // Inputs and Outputs
    defaultCountry = input<CountryCode>("ZW");
    placeholder = input<string>('Enter phone number');
    autoDetectCountry = input<boolean>(true);
    phoneNumberChange = output<string>();
    validPhoneNumber = output<string | null>();
    validationStateChange = output<ValidationState>();

    // ControlValueAccessor implementation
    private onChange = (value: string | null) => { };
    private onTouched = () => { };
    isDisabled = signal<boolean>(false); // Made public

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

        // Notify form control of value changes
        effect(() => {
            const validationState = this.validationState();
            const validPhone = validationState.isValid ?
                validationState.formattedInput : null;
            this.onChange(validPhone);
        });
    }

    async ngOnInit(): Promise<void> {
        this.countries = this.getCountriesList();
        this.filteredCountries.set(this.countries);

        if (this.autoDetectCountry()) {
            this.isDetectingCountry.set(true);

            // Phase 1: Fast detection (synchronous)
            const fastDetectedCountry = this.detectCountryFast();
            if (fastDetectedCountry) {
                const country = this.countries.find(c => c.isoCode === fastDetectedCountry);
                if (country) {
                    this.selectedCountry.set(country);
                    this.isDetectingCountry.set(false);
                }
            }

            // Phase 2: Accurate detection (asynchronous)
            this.detectCountryAccurate().then(accurateCountry => {
                // Only update if accurate detection succeeded and differs from fast detection
                if (accurateCountry && accurateCountry !== fastDetectedCountry) {
                    const country = this.countries.find(c => c.isoCode === accurateCountry);
                    if (country) {
                        this.selectedCountry.set(country);
                    }
                }
                this.isDetectingCountry.set(false);
            }).catch(error => {
                console.warn('Accurate country detection failed:', error);
                this.isDetectingCountry.set(false);
            });
        } else {
            // Set default country if auto-detection is disabled
            const defaultCountry = this.countries.find(
                (country) => country.isoCode === this.defaultCountry()
            );

            if (defaultCountry) {
                this.selectedCountry.set(defaultCountry);
            }
        }
    }

    /**
     * Fast country detection using browser properties (synchronous)
     */
    detectCountryFast(): CountryCode | null {
        // Try timezone-based detection first
        let countryCode = detectCountryFromTimezone();

        // If timezone detection failed, try language-based detection
        if (!countryCode) {
            countryCode = detectCountryFromLanguage();
        }

        return countryCode;
    }

    /**
     * Accurate country detection using IP-based services (asynchronous)
     */
    async detectCountryAccurate(): Promise<CountryCode | null> {
        try {
            // Try primary IP detection service
            let countryCode = await detectCountryFromIP();

            // If primary service failed, try fallback service
            if (!countryCode) {
                countryCode = await detectCountryFromIPFallback();
            }

            return countryCode;
        } catch (error) {
            console.warn('IP-based country detection failed:', error);
            return null;
        }
    }

    /**
     * Legacy method that combines all detection approaches
     * Kept for backward compatibility
     */
    async detectUserCountry(): Promise<CountryCode | null> {
        const fastCountry = this.detectCountryFast();
        if (fastCountry) return fastCountry;

        return await this.detectCountryAccurate();
    }

    selectCountry(country: Country): void {
        this.selectedCountry.set(country);
        this.phoneNumber.set(''); // Clear phone number when country changes
        this.closeDropdown();
        this.onTouched(); // Mark as touched when country changes
    }

    onPhoneNumberInput(event: Event): void {
        if (this.isDisabled()) return;

        const input = event.target as HTMLInputElement;
        const value = input.value;
        this.phoneNumber.set(value);
        this.phoneNumberChange.emit(value);
        this.onTouched(); // Mark as touched on input
    }

    onInputBlur(): void {
        this.onTouched();
    }

    // ControlValueAccessor methods
    writeValue(value: string | null): void {
        if (value) {
            // Parse the incoming value and set country/phone accordingly
            try {
                const parsedNumber = parsePhoneNumberFromString(value);
                if (parsedNumber) {
                    // Find and set the country
                    const country = this.countries.find(c => c.isoCode === parsedNumber.country);
                    if (country) {
                        this.selectedCountry.set(country);
                    }
                    // Set the national number (without country code)
                    this.phoneNumber.set(parsedNumber.nationalNumber);
                } else {
                    this.phoneNumber.set(value);
                }
            } catch {
                this.phoneNumber.set(value);
            }
        } else {
            this.phoneNumber.set('');
        }
    }

    registerOnChange(fn: (value: string | null) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.isDisabled.set(isDisabled);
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
}
