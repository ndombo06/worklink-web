import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-create-vehicle-booking',
  templateUrl: './create-vehicle-booking.component.html',
  standalone: false
})
export class CreateVehicleBookingComponent implements OnInit {
  addForm: FormGroup;
  vehicles = [
    { id: 1, name: 'Vehicle 1', model: 'Model 1', licensePlate: 'ABC123', capacity: 4 },
    { id: 2, name: 'Vehicle 2', model: 'Model 2', licensePlate: 'DEF456', capacity: 6 },
    // Add more vehicles as needed
  ];
  selectedVehicle: any;
  bookingSubmitted: boolean = false;
  bookingDetails: any = {};

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.addForm = this.fb.group({
      firstName: [''],
      lastName: [''],
      email: [''],
      phoneNumber: [''],
      vehicleId: [''],
      pickupTime: [''],
      dropoffTime: [''],
      acceptTerms: [false]
    });
  }

  onVehicleSelect(event: any): void {
    const vehicleId = event.target.value;
    this.selectedVehicle = this.vehicles.find(vehicle => vehicle.id === parseInt(vehicleId, 10));
  }

  createJob(form: FormGroup): void {
    if (form.valid) {
      // Store the booking details and show confirmation step
      this.bookingDetails = form.value;
      this.bookingSubmitted = true;
      // Additional submission handling can be added here
    }
  }
}
