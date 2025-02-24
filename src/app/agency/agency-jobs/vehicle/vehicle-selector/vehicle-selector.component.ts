import {
  Component,
  Input,
  Output,
  EventEmitter,
  forwardRef,
  ElementRef,
  HostListener,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';
import { Vehicle } from 'src/app/shared/models/VehicleResponse';

@Component({
  selector: 'app-vehicle-selector',
  standalone: false,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => VehicleSelectorComponent),
      multi: true,
    },
  ],
  template: `
    <div class="position-relative">
      <input
        type="text"
        class="form-control"
        [id]="id"
        [value]="selectedLocationDisplay"
        [class.disabled]="disabled"
        [attr.disabled]="disabled ? '' : null"
        [placeholder]="placeholder"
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
            *ngFor="let location of filteredVehicles"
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
      .dropdown-menu {
        max-height: 200px;
        overflow-y: auto;
        width: 100% !important;
        left: 0 !important;
        right: 0 !important;
        margin-top: 0;
      }
      .dropdown-item:hover {
        background-color: #e9ecef;
        cursor: pointer;
      }
      .form-group {
        position: relative;
      }
      .search-container {
        z-index: 1000;
      }
      .form-control {
        background-color: #fff;
        cursor: pointer;
      }
      .form-control.disabled {
        background-color: #e9ecef;
        cursor: not-allowed;
      }
    `,
  ],
})
export class VehicleSelectorComponent implements ControlValueAccessor {
  @Input() vehicles: Vehicle[] = [];
  @Input() id: string =
    'location-combobox-' + Math.random().toString(36).substring(2);
  @Input() searchPlaceholder: string = 'Search locations...';
  @Input() placeholder: string = '';

  @Output() vehicleSelected: EventEmitter<Vehicle> = new EventEmitter();

  filteredVehicles: Vehicle[] = [];
  searchText: string = '';
  selectedLocationDisplay: string = '';
  selectedLocationId: number | null = null;
  isSearching: boolean = false;
  @Input() disabled = false;

  private onChange: (value: number | null) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private elementRef: ElementRef) {}

  ngOnInit() {
    this.filteredVehicles = this.vehicles;
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isSearching = false;
    }
  }

  formatLocation(location: Vehicle): string {
    return `${location.name}, ${location.model},  ${location.regno}`;
  }

  onSearch() {
    const searchTerm = this.searchText.toLowerCase();
    this.filteredVehicles = this.vehicles.filter(
      (location) =>
        location.name.toLowerCase().includes(searchTerm) ||
        location.model.toLowerCase().includes(searchTerm)
    );
  }

  selectLocation(location: Vehicle) {
    this.selectedLocationId = location.id;
    this.selectedLocationDisplay = this.formatLocation(location);
    this.searchText = '';
    this.isSearching = false;
    // Emit value to parent
    this.vehicleSelected.emit(location);
    this.onChange(location.id);
    this.onTouched();
  }

  toggleSearch() {
    if (this.disabled) return;

    this.isSearching = !this.isSearching;
    if (this.isSearching) {
      this.filteredVehicles = this.vehicles;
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
      const location = this.vehicles.find((loc) => loc.id === locationId);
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

  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}
