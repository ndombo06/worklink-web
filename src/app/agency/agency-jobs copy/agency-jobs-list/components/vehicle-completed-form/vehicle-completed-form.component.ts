import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges, TemplateRef } from '@angular/core';
import { NgForm, ControlValueAccessor, NG_VALUE_ACCESSOR} from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import jsPDF from 'jspdf';
import { ToastrService } from 'ngx-toastr';
import { StorageService } from 'src/app/shared/services/storage.service';
import { TransportService } from 'src/app/shared/services/transport.service';
import { VehicleBookingService } from 'src/app/shared/services/vehicle-booking.service';
import { VehicleService } from 'src/app/shared/services/vehicle-service';
import { WorkerService } from 'src/app/shared/services/worker.service';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'vehicle-complete-modal',
    templateUrl: './vehicle-completed-form.component.html',
    styleUrls: ['./vehicle-completed-form.component.css'],
    standalone: false
})
export class VehicleCompletedComponent implements OnInit {
  @Input('transportStatus') transportStatus = '';
  @Input() log: any;
  @Output() updated = new EventEmitter<boolean>();

  selectedVehicle: any;
  vehicleDetails: any = {}; // Store details of a single vehicle
  vehicles: any = {}; // Initialize with an empty object or default values
  totalItems: number = 0;
  first: boolean = false;
  last: boolean = false;
  page: number = 1; // Default page number
  pageSize: number = 10; // Default page size
  showin: number = 0; // Counter for display purposes
  bookingVehicles: any[] = []; // Store multiple vehicles if fetched by status
  errorMessage: null;
  inventory: any;


  constructor(
      private bookingService: VehicleBookingService,
      private storageService: StorageService,
      private vehicleService: VehicleService,
      private modalService: NgbModal,

    ) {}

    ngOnInit(): void {
        // if (changes['transportStatus']) {
        //   this.fetchBookings();
        // }
        console.log("Log Data:",this.log);
        console.log('Transport Status:', this.transportStatus);
        console.log('Vehicle Details:', this.vehicleDetails);

        if (this.log && this.log.id) {
          // Fetch single vehicle details
          this.fetchVehicleDetails(this.log.id);
        } else {
          console.error('Log or Log ID is not valid');
        }

        // Fetch vehicles by booking status
        if (this.transportStatus) {
          this.getVehicleBookingStatus();
        }

        this.vehicleService.getVehicleById(this.log.id).subscribe({
          next: (data) => {
            // Add a `selected` property to each inventory item
            this.inventory = data.inventory.map((item: any) => ({
              ...item,
              selected: false // Initialize as not selected
            }));
            console.log('Inventory Items:', this.inventory);
          },
          error: (err) => {
            console.error('Error fetching inventory items:', err);
          }
        });

      }

      onCheckboxChange(event: any, item: any) {
        // Update the `selected` property based on the checkbox state
        item.selected = event.target.checked;

        // Log selected inventory for debugging
        const selectedItems = this.inventory
          .filter((inv: any) => inv.selected) // Filter selected items
          .map((inv: any) => inv.name); // Extract names

        console.log('Selected Items:', selectedItems);
      }


  // Fetch vehicle details by ID
  fetchVehicleDetails(vehicleId: number): void {
    this.vehicleService.getVehicleById(vehicleId).subscribe({
      next: (data) => {
        this.vehicleDetails = data; // Store fetched vehicle details
        console.log('Fetched Vehicle Details:', this.vehicleDetails);
      },
      error: (err) => {
        console.error('Error fetching vehicle details:', err);
      }
    });
}

 // Fetch vehicles by booking status
 getVehicleBookingStatus(): void {
  const agencyId = this.storageService.decrypt(localStorage.getItem('agentId'));
  this.bookingService
    .getAgencyLogsByStatus(
      this.transportStatus,
      agencyId,
      this.page - 1,
      this.pageSize,
      null,
      null,
      null,
      null
    )
    .subscribe({
      next: (data) => {
        this.totalItems = data.totalElements;
        this.first = data.first;
        this.last = data.last;

        this.showin = Math.min(this.page * this.pageSize, data.totalElements);
        this.bookingVehicles = data.content || []; // Store the list of vehicles
        console.log('Fetched Booking Vehicles:', this.bookingVehicles);
      },
      error: (err) => {
        console.error('Error fetching booking vehicles:', err);
      }
    });
}


    // Method for downloading the form as PDF
    downloadPDF() {
      const doc = new jsPDF();
      const formContent = document.getElementById('formContent'); // Get the form content to be captured

      if (formContent) {
        // Convert HTML to canvas (if needed for complex content)
        doc.html(formContent, {
          callback: (doc) => {
            doc.save('vehicle-condition-report.pdf'); // Download the PDF with a name
          },
          x: 10,
          y: 10
        });
      }
      this.closeModal();
    // this.refresh();
    }

    // Method to print the form
    printReport() {
      const formContent = document.getElementById('formContent'); // Get the form content to be printed
      if (formContent) {
        const printWindow = window.open('', '_blank');
        printWindow?.document.write(formContent.innerHTML);
        printWindow?.document.close();
        printWindow?.print(); // Open the print dialog
      }

      this.closeModal();
    // this.refresh();
    }


  // Method to close the modal (using ng-bootstrap modal service)
  closeModal() {
    this.modalService.dismissAll(); // This closes the modal
  }

  // // Method to refresh the form data
  // refresh() {
  //   this.fuelLevelIn = 1; // Reset fuel level slider
  //   this.mileageOut = 0; // Reset mileage input
  //   this.checkoutItems = {
  //     babySitter: false,
  //     spareWheel: false,
  //     spannerKit: false,
  //     emergencyTriangle: false
  //   }; // Reset checkboxes
  //   this.damageImage = ''; // Reset damage image URL
  // }



}
