import {
  Component,
  Input,
  Output,
  EventEmitter,
  forwardRef,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

import { carDoors } from './doors-selector';
@Component({
  selector: 'app-doors-selector',
  standalone: false,
  templateUrl: './doors-selector.component.html',
  styleUrls: ['./doors-selector.component.css'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DoorSelectorComponent),
      multi: true,
    },
  ],
})
export class DoorSelectorComponent implements ControlValueAccessor {
  doors: string[] = carDoors; // Use the carDoors array
  filteredDoors: string[] = this.doors;
  searchText: string = '';
  @Input() label?: string;
  @Input() cssClass?: string;
  @Input() selectedDoor: string = ''; // Variable to hold the selected door
  @Input() disabled = false;
  @Output() doorSelected = new EventEmitter<string>(); // Emit the selected door
  isSearching: boolean = false;

  onChange: any = () => {};
  onTouch: any = () => {};

  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  writeValue(value: string): void {
    this.selectedDoor = value; // Assign the selected door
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

  selectDoor(door: string) { // Handle door selection
    this.selectedDoor = door;
    this.doorSelected.emit(door); // Emit the selected door
    this.onChange(door);
    this.onTouch();
    this.searchText = '';
    this.isSearching = false;
  }

  onSearch(value: string) {
    this.searchText = value;
    this.filteredDoors = this.doors.filter((door) =>
      door.toLowerCase().includes(value.toLowerCase())
    );
  }

  toggleSearch() {
    if (this.disabled) return;
    this.isSearching = !this.isSearching;
    if (this.isSearching) {
      this.filteredDoors = this.doors;
      setTimeout(() => {
        document
          .querySelector<HTMLInputElement>(
            'input[placeholder="Search door..."]'
          )
          ?.focus();
      });
    }
  }
}
