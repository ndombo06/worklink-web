import {
  Component,
  Input,
  Output,
  EventEmitter,
  forwardRef,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { selectedSeats } from './seats-selector';

@Component({
  selector: 'app-seats-selector',
  standalone: false,
  templateUrl: './seats-selector.component.html',
  styleUrls: ['./seats-selector.component.css'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SeatSelectorComponent),
      multi: true,
    },
  ],
})
export class SeatSelectorComponent implements ControlValueAccessor {
  seats: string[] = selectedSeats; // Replace vehicleMakes with selectedSeats
  filteredSeats: string[] = this.seats;
  searchText: string = '';
  @Input() label?: string;
  @Input() cssClass?: string;
  @Input() selectedSeat: string = ''; // Replace selectedMake with selectedSeat
  @Input() disabled = false;
  @Output() seatSelected = new EventEmitter<string>(); // Replace makeSelected with seatSelected
  isSearching: boolean = false;

  onChange: any = () => {};
  onTouch: any = () => {};

  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  writeValue(value: string): void {
    this.selectedSeat = value; // Update for selectedSeat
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

  selectSeat(seat: string) { // Replace selectMake with selectSeat
    this.selectedSeat = seat;
    this.seatSelected.emit(seat); // Replace makeSelected.emit with seatSelected.emit
    this.onChange(seat);
    this.onTouch();
    this.searchText = '';
    this.isSearching = false;
  }

  onSearch(value: string) {
    this.searchText = value;
    this.filteredSeats = this.seats.filter((seat) =>
      seat.toLowerCase().includes(value.toLowerCase())
    );
  }

  toggleSearch() {
    if (this.disabled) return;
    this.isSearching = !this.isSearching;
    if (this.isSearching) {
      this.filteredSeats = this.seats;
      setTimeout(() => {
        document
          .querySelector<HTMLInputElement>(
            'input[placeholder="Search seat..."]'
          )
          ?.focus();
      });
    }
  }
}
