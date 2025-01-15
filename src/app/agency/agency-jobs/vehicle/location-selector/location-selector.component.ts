import {
  Component,
  Input,
  forwardRef,
  ElementRef,
  HostListener,
  Optional,
  Host,
} from '@angular/core';
import {
  NG_VALUE_ACCESSOR,
  ControlValueAccessor,
  FormGroupDirective,
} from '@angular/forms';

export interface Location {
  id: number;
  city: string;
  cityAscii: string | null;
  lng: number | null;
  lat: number | null;
  country: string;
  iso3: string | null;
  iso2: string | null;
  capital: string | null;
  adminName: string | null;
}

@Component({
  selector: 'app-location-selector',
  standalone: false,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => LocationSelectorComponent),
      multi: true,
    },
  ],
  template: `
    <div class="form-group position-relative">
      <input
        type="text"
        class="form-control mb-2"
        [id]="id"
        [value]="selectedLocationDisplay"
        [disabled]="disabled || formDisabled"
        readonly
        (click)="toggleSearch()"
      />

      <div
        *ngIf="isSearching"
        class="search-container position-absolute w-100 bg-white border rounded shadow-sm"
      >
        <div class="p-2">
          <input
            type="text"
            class="form-control"
            [(ngModel)]="searchText"
            (input)="onSearch()"
            [placeholder]="searchPlaceholder"
            #searchInput
          />
        </div>
        <div class="dropdown-menu d-block w-100 position-relative border-0">
          <a
            class="dropdown-item"
            *ngFor="let location of filteredLocations"
            (click)="selectLocation(location)"
          >
            {{ formatLocation(location) }}
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .search-container {
        z-index: 1000;
      }
      .dropdown-menu {
        max-height: 200px;
        overflow-y: auto;
      }
    `,
  ],
})
export class LocationSelectorComponent implements ControlValueAccessor {
  @Input() locations: Location[] = [];
  @Input() id: string =
    'location-combobox-' + Math.random().toString(36).substring(2);
  @Input() searchPlaceholder: string = 'Search locations...';

  filteredLocations: Location[] = [];
  searchText: string = '';
  selectedLocationDisplay: string = '';
  selectedLocationId: number | null = null;
  isSearching: boolean = false;
  disabled = false;
  formDisabled = false;

  private onChange: (value: number | null) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private elementRef: ElementRef,
    @Optional() @Host() private formGroupDirective: FormGroupDirective
  ) {}

  ngOnInit() {
    this.filteredLocations = this.locations;
    this.formDisabled = this.formGroupDirective?.disabled ?? false;

    this.formGroupDirective?.statusChanges?.subscribe((status) => {
      this.formDisabled = status === 'DISABLED';
    });
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isSearching = false;
    }
  }

  formatLocation(location: Location): string {
    return `${location.city}, ${location.country}`;
  }

  onSearch() {
    const searchTerm = this.searchText.toLowerCase();
    this.filteredLocations = this.locations.filter(
      (location) =>
        location.city.toLowerCase().includes(searchTerm) ||
        location.country.toLowerCase().includes(searchTerm)
    );
  }

  selectLocation(location: Location) {
    this.selectedLocationId = location.id;
    this.selectedLocationDisplay = this.formatLocation(location);
    this.searchText = '';
    this.isSearching = false;
    this.onChange(location.id);
    this.onTouched();
  }

  toggleSearch() {
    if (this.disabled || this.formDisabled) return;

    this.isSearching = !this.isSearching;
    if (this.isSearching) {
      this.filteredLocations = this.locations;
      setTimeout(() => {
        document
          .querySelector<HTMLInputElement>(
            `input[placeholder="${this.searchPlaceholder}"]`
          )
          ?.focus();
      });
    }
  }

  writeValue(locationId: number | null): void {
    this.selectedLocationId = locationId;
    if (locationId) {
      const location = this.locations.find((loc) => loc.id === locationId);
      if (location) {
        this.selectedLocationDisplay = this.formatLocation(location);
      }
    } else {
      this.selectedLocationDisplay = '';
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}
