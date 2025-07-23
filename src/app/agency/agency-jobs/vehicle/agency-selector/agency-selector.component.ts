import {
    Component,
    Input,
    forwardRef,
    ElementRef,
    HostListener,
    inject,
    signal,
    computed,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';

export interface Agency {
    id: number;
    agencyId: number;
    name: string;
    email: string;
    telephone: string;
    status: string;
    agencyType: string;
    baseCurrency: string;
    billingEmail: string;
    totalVehicles: number;
    address?: {
        country: string;
        county: string;
        firstLine: string;
        postcode: string;
        secondLine: string;
        town: string;
    };
    bankDetails?: {
        accountName: string;
        accountNumber: string;
        sortCode: string;
    };
    logo?: string;
    service?: string;
    createdBy?: string;
    createdDate?: string;
}

@Component({
    selector: 'app-agency-selector',
    standalone: false,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => AgencySelectorComponent),
            multi: true,
        },
    ],
    template: `
    <div class="position-relative">
      <input
        type="text"
        class="form-control"
        [id]="id"
        [value]="selectedAgencyDisplay()"
        [class.disabled]="disabled()"
        [attr.disabled]="disabled() ? '' : null"
        [placeholder]="placeholder"
        readonly
        (click)="toggleSearch()"
      />

      <div
        *ngIf="isSearching()"
        class="search-container position-absolute w-100 bg-white border rounded shadow-sm"
      >
        <div class="p-2">
          <input
            type="text"
            class="form-control"
            [ngModel]="searchText()"
            (ngModelChange)="searchText.set($event); onSearch()"
            [placeholder]="searchPlaceholder"
            #searchInput
          />
        </div>
        <div class="dropdown-menu d-block w-100 position-relative border-0">
          <a
            class="dropdown-item"
            *ngFor="let agency of filteredAgencies()"
            (click)="selectAgency(agency)"
          >
            {{ formatAgency(agency) }}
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
export class AgencySelectorComponent implements ControlValueAccessor {
    private elementRef = inject(ElementRef);

    @Input() agencies: Agency[] = [];
    @Input() id: string =
        'agency-combobox-' + Math.random().toString(36).substring(2);
    @Input() searchPlaceholder: string = 'Search agencies...';
    @Input() placeholder: string = '';

    // Signals for component state
    filteredAgencies = signal<Agency[]>([]);
    searchText = signal('');
    selectedAgencyDisplay = signal('');
    selectedAgencyId = signal<number | null>(null);
    isSearching = signal(false);
    disabled = signal(false);

    // Computed for filtering agencies based on search
    private agenciesFiltered = computed(() => {
        const searchTerm = this.searchText().toLowerCase();
        if (!searchTerm) return this.agencies;

        return this.agencies.filter(
            (agency) =>
                agency.name.toLowerCase().includes(searchTerm)
        );
    });

    private onChange: (value: number | null) => void = () => { };
    private onTouched: () => void = () => { };

    ngOnInit() {
        this.filteredAgencies.set(this.agencies);
    }

    ngOnChanges() {
        // Update filtered agencies when agencies input changes
        this.filteredAgencies.set(this.agencies);
    }

    @HostListener('document:click', ['$event'])
    onClickOutside(event: Event) {
        if (!this.elementRef.nativeElement.contains(event.target)) {
            this.isSearching.set(false);
        }
    }

    formatAgency(agency: Agency): string {
        return `${agency.name}`;
    }

    onSearch() {
        this.filteredAgencies.set(this.agenciesFiltered());
    }

    selectAgency(agency: Agency) {
        this.selectedAgencyId.set(agency.id);
        this.selectedAgencyDisplay.set(this.formatAgency(agency));
        this.searchText.set('');
        this.isSearching.set(false);
        this.onChange(agency.id);
        this.onTouched();
    }

    toggleSearch() {
        if (this.disabled()) return;

        this.isSearching.set(!this.isSearching());
        if (this.isSearching()) {
            this.filteredAgencies.set(this.agencies);
            setTimeout(() => {
                document
                    .querySelector<HTMLInputElement>(
                        `input[placeholder="${this.searchPlaceholder}"]`
                    )
                    ?.focus();
            });
        }
    }

    writeValue(agencyId: number | null): void {
        this.selectedAgencyId.set(agencyId);
        if (agencyId) {
            const agency = this.agencies.find((ag) => ag.id === agencyId);
            if (agency) {
                this.selectedAgencyDisplay.set(this.formatAgency(agency));
            }
        } else {
            this.selectedAgencyDisplay.set('');
        }
    }

    registerOnChange(fn: any): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: any): void {
        this.onTouched = fn;
    }

    setDisabledState?(isDisabled: boolean): void {
        this.disabled.set(isDisabled);
    }
}
