import { Component, EventEmitter, Input, OnInit, Output, TemplateRef } from '@angular/core';
import { NgForm, ControlValueAccessor, NG_VALUE_ACCESSOR} from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import jsPDF from 'jspdf';
import { ToastrService } from 'ngx-toastr';
import { StorageService } from 'src/app/shared/services/storage.service';
import { TransportService } from 'src/app/shared/services/transport.service';
import { VehicleBookingService } from 'src/app/shared/services/vehicle-booking.service';
import { WorkerService } from 'src/app/shared/services/worker.service';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'transport-info-modal',
    templateUrl: './transport-info-modal.html',
    styleUrls: ['./transport-info-modal.css'],
    standalone: false
})
export class TransportInfoModalComponent implements OnInit {
  @Input('teamLeaderView') teamLeaderView = false ;
  @Input() dataFromParent!: string;
  @Input() log: any;
  @Output() updated = new EventEmitter<boolean>();
  currency = environment.currency;

  workers:any;
  // vehicles: any;
  bookedWorkers=[];
  userType: any;
  riskDoc: any;
  extremeRag: Array<String> = ['S','H','M'];
  uploadDoc: boolean = false;
  agencyId: any;
  viewFullDetails: boolean = false;
  mileage: number | null = null;

  //Signature fields

  savedSignature: string | null = null; // Holds the saved signature (data URL)
  private canvasContext: CanvasRenderingContext2D | null = null;
  private drawing = false;


  //Handover fields

  // Bind the form data
  fuelLevelOut: number = 1; // Default value at 1/4
  fuelLevelIn: number = 1; // Default value at 1/4
  mileageOut: number =0;
  checkoutItems = {
    babySitter: false,
    spareWheel: false,
    spannerKit: false,
    emergencyTriangle: false
  };

  damageImage: string;  // The URL of the damage image

   // Initialize necessary form data properties for return
   fuelIn: number = 0;
   mileageIn: number = 0;
   returnItems: string = 'string'; // Placeholder, you can replace it with actual return items
   signatureIn: string = 'string'; // Placeholder, replace it with actual signature




  constructor(

    private storageService: StorageService,
    private transportService: TransportService,
    private toast: ToastrService,
    private modalService: NgbModal,
    private workerService: WorkerService,
    private bookingService: VehicleBookingService,
   ) {
    //this.userType = authService.getUserType();
    this.agencyId =this.storageService.decrypt(localStorage.getItem('agentId'));
   }

  ngOnInit(): void {

    console.log("Log Data:",this.log);
  }


  // Handle form submission
  handleSubmit(form: NgForm) {
    if (!form.valid) {
      this.toast.error('Please complete all required fields.');
      return;
    }

    // Call the appropriate method based on the log's status
    switch (this.log?.status) {
      case 'BOOKED':
        this.submitHandover();
        break;

      case 'WAITINGAUTH':
        this.submitReturn();
        break;

      // case 'COMPLETE':
      //   this.submitCompleteBooking();
      //   break;

      default:
        this.toast.error('Unknown status. Cannot submit the form.');
        break;
    }
  }

  calculateDaysHired(): number {
    if (this.log.invoices && this.log.invoices.length > 0) {
        const rentalItems = this.log.invoices[0].invoiceItemResult.filter(
            item => item.description.includes("Car rental for")
        );
        if (rentalItems.length > 0) {
            return rentalItems.length;
        }
    }

    // Default fallback
    return 1;
}

  getTotalMileageAllowance(): number {
    if (this.log.vehicle.maxDailyMileage === 0) {
        return 0;
    }

    const baseMileage = this.log.vehicle.maxDailyMileage;
    const extraMileage = this.log.promotion?.promotionType === 'EXTRA_MILEAGE'
        ? this.log.promotion.extraMileage
        : 0;

    return baseMileage + extraMileage;
}

// Submit for "AVAILABLE" status
private submitHandover() {
  const data = {
      checkoutItems: this.getCheckoutItems(),
      damageImage: this.damageImage,
      fuelOut: this.fuelLevelOut,
      id: this.log?.id,  // Assuming a static ID or it can be dynamic
      mileageOut:this.mileageOut
  };

  this.bookingService.handoverVehicle(data).subscribe(
    (response) => {
      console.log('Vehicle returned:', response);
      this.toast.success('Vehicle marked as returned!');
      this.updated.emit(true);
      this.refresh();
    },
    (error) => {
      console.log('Failed to mark:', error);
      this.toast.error('Failed to mark vehicle as returned.');
    }
  );

  this.closeModal();
  this.refresh();
}

private submitReturn(){
  const payload = {
    fuelIn: this.fuelIn,
    id: this.log.id,
    mileageIn: this.mileageIn,
    returnItems: this.returnItems,
    signatureIn: this.signatureIn
  };

  this.bookingService.returnVehicle(payload).subscribe(
    (response) => {
      console.log('Booking Completed:', response);
      this.toast.success('Booking completed successfully!');
    },
    (error) => {
      console.error('Error completing booking:', error);
      this.toast.error('There was an error completing the booking!');
    }
  );

  this.closeModal();
  this.refresh();

}


// Submit for "COMPLETE" status
// private submitCompleteBooking() {
//   const data = {
//     id: this.log?.id,
//     mileageOut: this.mileageOut,
//     fuelLevelOut: this.fuelLevelOut
//   };

//   this.bookingService.completeBooking(data).subscribe(
//     (response) => {
//       this.toastr.success('Booking successfully completed!');
//     },
//     (error) => {
//       this.toastr.error('Failed to complete booking.');
//     }
//   );
// }


  // // Method to handle the Complete Booking button click
  // completeBooking() {
  //   const payload = {
  //     fuelIn: this.fuelIn,
  //     id: this.log.id,
  //     mileageIn: this.mileageIn,
  //     returnItems: this.returnItems,
  //     signatureIn: this.signatureIn
  //   };

  //     this.bookingService.completeBooking(payload).subscribe(
  //       (response) => {
  //         console.log('Booking Completed:', response);
  //         this.toast.success('Booking completed successfully!');
  //       },
  //       (error) => {
  //         console.error('Error completing booking:', error);
  //         this.toast.error('There was an error completing the booking!');
  //       }
  //     );

  //     this.closeModal();
  //     this.refresh();
  // }

  // // Method to handle form submission
  // submitForm() {
  //   const formData = {
  //     checkoutItems: this.getCheckoutItems(),
  //     damageImage: this.damageImage,
  //     fuelOut: this.fuelLevelOut,
  //     id: this.log.id,  // Assuming a static ID or it can be dynamic
  //     mileageOut:this.mileageOut
  //   };

  //   this.bookingService.handoverVehicle(formData).subscribe(
  //     (response) => {
  //       console.log('Form submitted successfully', response);
  //       this.toast.success('Form submitted successfully!');
  //     },
  //     (error) => {
  //       console.error('Error submitting form', error);
  //       this.toast.error('Error submitting the form!');
  //     }
  //   );

  //   this.closeModal();
  //   this.refresh();
  // }

   // Method to gather the selected checkout items
   getCheckoutItems() {
    const items = [];
    if (this.checkoutItems.babySitter) items.push('baby sitter');
    if (this.checkoutItems.spareWheel) items.push('spare wheel');
    if (this.checkoutItems.spannerKit) items.push('spanner kit');
    if (this.checkoutItems.emergencyTriangle) items.push('emergency triangle');
    return items.join(', ');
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
    this.refresh();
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
    this.refresh();
    }



  // Method to close the modal (using ng-bootstrap modal service)
  closeModal() {
    this.modalService.dismissAll(); // This closes the modal
  }

  // Method to refresh the form data
  refresh() {
    this.fuelLevelOut = 1; // Reset fuel level slider
    this.mileageOut = 0; // Reset mileage input
    this.checkoutItems = {
      babySitter: false,
      spareWheel: false,
      spannerKit: false,
      emergencyTriangle: false
    }; // Reset checkboxes
    this.damageImage = ''; // Reset damage image URL
  }

  damageItems = [
    { area: '#123 - Diamond Cut/polished Alloy', description: 'Scratch/Scuff >2mm deep >20mm wide', charge: 0 },
    { area: '#084 - Mirror Housing', description: 'Scratch/Scuff 25mm-75mm Paint Damage', charge: 0 },
    { area: '#152 - Bonnet', description: 'Scratch/Scuff 40 - 75mm', charge: 0 }
  ];



  getFuelGradient() {
    // Gradual colors from Red to Green based on the fuel level
    const colors = ['#FF0000', '#FF7F00', '#FFFF00', '#ADFF2F', '#00FF00'];
    const index = Math.min(this.fuelLevelOut, colors.length - 1);
    return `linear-gradient(to right, ${colors.slice(0, index + 1).join(', ')})`;
  }
  toggleTrue(val){
    this.uploadDoc = true;
  }

  toggleView(){
    this.viewFullDetails = !this.viewFullDetails;
  }

  getBookingsArrayzz(r){
    let count = 0;
    r.bookings?.forEach(bks => {
      if(!['NEW','APPLIED', 'CANCELLED', 'EXPIRED'].includes(bks.shiftStatus))
        count++;
    });
    r.bookingsCount = count;

    if(r.numberOfStaff < r.bookingsCount){
      return 0;
    }else{
      return r.numberOfStaff-r.bookingsCount;
    }
  }

  openDoc(selectedJo){
    this.workerService.openDoc(selectedJo);
  }



  getSpecWorkers(id){
    let woks = this.workers?.filter(wk=>wk.workerSpecId == id);
    return woks==undefined?[]:woks[0]?.workers;
  }


  openModal(modal) {
    this.modalService.dismissAll();
    this.modalService.open(modal, {centered: true, size: 'lg'})
  }

  closeModals(){
    this.modalService.dismissAll();
  };

openSignatureModal(modal: any) {
  this.modalService.open(modal, { size: 'lg', centered: true }).result.then(
    (result) => {
      console.log(`Closed with: ${result}`);
    },
    (reason) => {
      console.log(`Dismissed: ${reason}`);
    }
  );

  setTimeout(() => this.initializeCanvas(), 0); // Ensure canvas is initialized
}

// Initialize canvas for drawing
initializeCanvas() {
  const canvas = document.getElementById('signatureCanvas') as HTMLCanvasElement;
  this.canvasContext = canvas.getContext('2d');
  if (!this.canvasContext) return;

  canvas.addEventListener('mousedown', this.startDrawing.bind(this));
  canvas.addEventListener('mousemove', this.draw.bind(this));
  canvas.addEventListener('mouseup', this.stopDrawing.bind(this));
  canvas.addEventListener('mouseleave', this.stopDrawing.bind(this));
}

// Start drawing
startDrawing(event: MouseEvent) {
  if (!this.canvasContext) return;
  this.drawing = true;
  this.canvasContext.beginPath();
  this.canvasContext.moveTo(
    event.offsetX,
    event.offsetY
  );
}

// Draw on the canvas
draw(event: MouseEvent) {
  if (!this.canvasContext || !this.drawing) return;
  this.canvasContext.lineTo(
    event.offsetX,
    event.offsetY
  );
  this.canvasContext.strokeStyle = 'black';
  this.canvasContext.lineWidth = 2;
  this.canvasContext.stroke();
}

// Stop drawing
stopDrawing() {
  this.drawing = false;
}

// Clear signature
clearSignature() {
  if (!this.canvasContext) return;
  this.canvasContext.clearRect(0, 0, 500, 200);
}

// Save signature
saveSignature(modal: any) {
  const canvas = document.getElementById('signatureCanvas') as HTMLCanvasElement;
  this.savedSignature = canvas.toDataURL('image/png'); // Save as data URL
  modal.close(); // Close the modal
}

}
