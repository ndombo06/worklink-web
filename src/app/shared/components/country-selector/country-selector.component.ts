import { Component, input, output, OnInit, signal, ViewChild, ElementRef, HostListener, forwardRef, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { getCountries, getCountryCallingCode, type CountryCode, CountryCallingCode } from 'libphonenumber-js';
import { COUNTRY_NAMES } from '../../util/country-utils';

type Country = {
    name: string;
    isoCode: CountryCode;
    dialCode: CountryCallingCode;
    flag: string;
};

@Component({
    selector: 'country-selector',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './country-selector.component.html',
    styleUrls: ['./country-selector.component.css'],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => CountrySelectorComponent),
            multi: true
        }
    ]
})
export class CountrySelectorComponent implements OnInit, ControlValueAccessor {
    @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;

    countries: Country[] = [];
    selectedCountry = signal<Country | null>(null);
    searchTerm = signal<string>('');
    filteredCountries = signal<Country[]>([]);
    isDropdownOpen = signal<boolean>(false);

    // Inputs/Outputs
    defaultCountry = input<CountryCode>('ZW');
    countryChange = output<Country>();
    countryCodeChange = output<CountryCode>();

    // ControlValueAccessor
    private onChange = (value: string | null) => { }; // Changed to string
    private onTouched = () => { };
    isDisabled = signal<boolean>(false);

    constructor() {
        // Emit country changes
        effect(() => {
            const country = this.selectedCountry();
            if (country) {
                this.countryChange.emit(country);
                this.countryCodeChange.emit(country.isoCode);
                this.onChange(country.name); // Changed to emit name instead of code
            } else {
                this.onChange(null);
            }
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
        this.onTouched();
    }

    // ControlValueAccessor methods
    writeValue(value: string | null): void { // Changed to string
        if (value) {
            const country = this.countries.find(c => c.name === value);
            if (country) {
                this.selectedCountry.set(country);
            }
        } else {
            this.selectedCountry.set(null);
        }
    }
    registerOnChange(fn: (value: string | null) => void): void { // Changed to string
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
        const dropdown = target.closest('.country-selector-dropdown');
        if (!dropdown) {
            this.closeDropdown();
        }
    }

    // Country utilities (copied from phone-input)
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
            // ignore
        }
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
                } catch {
                    return null;
                }
            })
            .filter((c): c is Country => c !== null)
            .sort((a, b) => a.name.localeCompare(b.name));
    }
}
