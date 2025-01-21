import {
  Component,
  Input,
  Output,
  EventEmitter,
  forwardRef,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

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
  seats: string[] = Array.from({ length: 35 }, (_, i) => (i + 1).toString()); // Replace vehicleMakes with selectedSeats
  filteredSeats: string[] = this.seats;
  searchText: string = '';
  @Input() label?: string;
  @Input() cssClass?: string;
  @Input() selectedSeat: string = '';
  @Input() disabled = false;
  @Output() seatSelected = new EventEmitter<string>();
  isSearching: boolean = false;

  onChange: any = () => {};
  onTouch: any = () => {};

  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  writeValue(value: string): void {
    this.selectedSeat = value;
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

  selectSeat(seat: string) {
    this.selectedSeat = seat;
    this.seatSelected.emit(seat);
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
            'input[placeholder="Search number of seats..."]'
          )
          ?.focus();
      });
    }
  }
}
