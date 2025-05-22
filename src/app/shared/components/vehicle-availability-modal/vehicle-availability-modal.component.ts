import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { VehicleAvailabilityCalendarComponent } from '../vehicle-availability-calendar/vehicle-availability-calendar.component';

@Component({
  selector: 'app-vehicle-availability-modal',
  templateUrl: './vehicle-availability-modal.component.html',
  styleUrls: ['./vehicle-availability-modal.component.css'],
  standalone: true,
  imports: [CommonModule, VehicleAvailabilityCalendarComponent]
})
export class VehicleAvailabilityModalComponent {
  @Input() vehicleId: number;
  @Input() vehicleName: string;
  @Input() readOnly: boolean = false;

  constructor(public activeModal: NgbActiveModal) {}

  onAvailabilityChanged(event: any): void {
    // Close the modal after successful update
    this.activeModal.close(event);
  }
}
