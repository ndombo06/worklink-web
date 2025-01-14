import {
  Component,
  Input,
  Output,
  EventEmitter,
  forwardRef,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { vehicleMakes } from './vehicle-makes';

@Component({
  selector: 'app-vehicle-make-selector',
  standalone: false,
  templateUrl: './vehicle-make-selector.component.html',
  styleUrls: ['./vehicle-make-selector.component.css'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => VehicleMakeSelectorComponent),
      multi: true,
    },
  ],
})
export class VehicleMakeSelectorComponent implements ControlValueAccessor {
  makes: string[] = vehicleMakes;
  filteredMakes: string[] = this.makes;
  searchText: string = '';
  @Input() label?: string;
  @Input() cssClass?: string;
  @Input() selectedMake: string = '';
  @Input() disabled = false;
  @Output() makeSelected = new EventEmitter<string>();
  isSearching: boolean = false;

  onChange: any = () => {};
  onTouch: any = () => {};

  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  writeValue(value: string): void {
    this.selectedMake = value;
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouch = fn;
  }

  onBlur() {
    // Small delay to allow for item selection
    setTimeout(() => {
      this.isSearching = false;
    }, 200);
  }

  selectMake(make: string) {
    this.selectedMake = make;
    this.makeSelected.emit(make);
    this.onChange(make);
    this.onTouch();
    this.searchText = '';
    this.isSearching = false;
  }

  onSearch(value: string) {
    this.searchText = value;
    this.filteredMakes = this.makes.filter((make) =>
      make.toLowerCase().includes(value.toLowerCase())
    );
  }

  toggleSearch() {
    if (this.disabled) return;
    this.isSearching = !this.isSearching;
    if (this.isSearching) {
      this.filteredMakes = this.makes;
      setTimeout(() => {
        document
          .querySelector<HTMLInputElement>(
            'input[placeholder="Search vehicle make..."]'
          )
          ?.focus();
      });
    }
  }
}
