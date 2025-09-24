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
import { AssetService } from 'src/app/shared/services/asset.service';
import { AuthService } from 'src/app/shared/services/auth.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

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
            (input)="onSearchInput(searchText)"
            [placeholder]="searchPlaceholder"
            #searchInput
          />
        </div>
        <div class="dropdown-menu d-block w-100 position-relative border-0">
          <a
            class="dropdown-item"
            *ngFor="let location of filteredVehicles"
            (click)="selectVehicle(location)"
          >
            {{ formatVehicle(location) }}
          </a>
          <div class="dropdown-item text-muted" *ngIf="isLoading && filteredVehicles.length === 0">
            Searching...
          </div>
          <div class="dropdown-item text-muted" *ngIf="!isLoading && filteredVehicles.length === 0 && searchText">
            No vehicles found
          </div>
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
  @Input() id: string = 'location-combobox-' + Math.random().toString(36).substring(2);
  @Input() searchPlaceholder: string = 'Search vehicle...';
  @Input() placeholder: string = '';
  // Optional inputs to enable server-side availability search
  @Input() start?: string; // ISO or datetime-local string
  @Input() end?: string;   // ISO or datetime-local string
  @Input() locationId?: number | null; // For admin context if needed

  @Output() vehicleSelected: EventEmitter<Vehicle> = new EventEmitter();

  filteredVehicles: Vehicle[] = [];
  searchText: string = '';
  selectedLocationDisplay: string = '';
  selectedLocationId: number | null = null;
  isSearching: boolean = false;
  @Input() disabled = false;
  isLoading = false;

  private search$ = new Subject<string>();

  private onChange: (value: number | null) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(
    private elementRef: ElementRef,
    private assetService: AssetService,
    private authService: AuthService,
    private storageService: StorageService,
  ) {}

  ngOnInit() {
    // Debounce user input before searching server
    this.search$
      .pipe(debounceTime(400), distinctUntilChanged())
      .subscribe((term) => {
        this.performServerSearch(term);
      });
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isSearching = false;
    }
  }

  formatVehicle(location: Vehicle): string {
    return `${location.name}, ${location.model},  ${location.regno}`;
  }

  onSearchInput(term: string) {
    // Only trigger server search when at least 2 characters are entered
    if (!term || term.trim().length < 2) {
      this.filteredVehicles = [];
      this.isLoading = false;
      return;
    }
    this.isLoading = true;
    this.search$.next(term.trim());
  }

  private performServerSearch(term: string) {
    const userType = this.authService.getUserType();
    const start = this.start ?? '';
    const end = this.end ?? '';
    const page = 0;
    const size = 50;

    if (userType === 'admin') {
      // For admin, locationId is optional; service will default to 1 if not provided
      this.assetService
        .getAdminAvailableVehicles(start, end, term, page, size, this.locationId ?? undefined)
        .subscribe({
          next: (data: any) => {
            this.filteredVehicles = Array.isArray(data?.content) ? data.content : [];
            this.isLoading = false;
          },
          error: () => {
            this.filteredVehicles = [];
            this.isLoading = false;
          },
        });
    } else {
      const agencyId = this.storageService.decrypt(localStorage.getItem('agentId'));
      this.assetService
        .getAgencyAvailableVehicles(agencyId, start, end, term, page, size)
        .subscribe({
          next: (data: any) => {
            this.filteredVehicles = Array.isArray(data?.content) ? data.content : [];
            this.isLoading = false;
          },
          error: () => {
            this.filteredVehicles = [];
            this.isLoading = false;
          },
        });
    }
  }

  selectVehicle(vehicle: Vehicle) {
    this.selectedLocationId = vehicle.id;
    this.selectedLocationDisplay = this.formatVehicle(vehicle);
    this.searchText = '';
    this.isSearching = false;
    // Emit value to parent
    this.vehicleSelected.emit(vehicle);
    this.onChange(vehicle.id);
    this.onTouched();
  }

  toggleSearch() {
    if (this.disabled) return;

    this.isSearching = !this.isSearching;
    if (this.isSearching) {
      // Do not preload with local list; wait for user to type to query server
      setTimeout(() => {
        document
          .querySelector<HTMLInputElement>(
            `input[placeholder="${this.searchPlaceholder}"]`
          )
          ?.focus();
      });
    }
  }

  writeValue(vehicleId: number | null): void {
    this.selectedLocationId = vehicleId;
    if (vehicleId) {
      const location = this.vehicles.find((loc) => loc.id === vehicleId);
      if (location) {
        this.selectedLocationDisplay = this.formatVehicle(location);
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
