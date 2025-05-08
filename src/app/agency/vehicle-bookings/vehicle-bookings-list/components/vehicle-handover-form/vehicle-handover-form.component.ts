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
import { VehicleService } from '../../../../../shared/services/vehicle-service';
import { CommentService } from 'src/app/shared/services/comment.service';
import { Comment } from 'src/app/shared/services/types';
@Component({
    selector: 'vehicle-handover-modal',
    templateUrl: './vehicle-handover-form.component.html',
    styleUrls: ['./vehicle-handover-form.component.css'],
    standalone: false
})
export class VehicleHandOverComponent implements OnInit {
  @Input('teamLeaderView') teamLeaderView = false ;
  @Input() dataFromParent!: string;
  @Input() log: any = {}; // Initialize with a default value
  @Output() updated = new EventEmitter<boolean>();
  @Input() inventory: any[];
  @Output() handoverData = new EventEmitter<any>(); // Emits data to the parent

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
  today: Date = new Date(); // Add today property
  vehicleInventories: any[] = []; // Placeholder for fetched inventories
  acknowledgeTerms: boolean = false;
  savedSignature: string | null = null; // Holds the saved signature (data URL)
  private canvasContext: CanvasRenderingContext2D | null = null;
  private drawing = false;

  fuelLevelOut: number = 1; // Default value at 1/4
  fuelLevelIn: number = 1; // Default value at 1/4
  mileageOut: number =0;
  damageImage: string;  // The URL of the damage image
  damageImageIn: string;
   fuelIn: number = 0;
   mileageIn: number = 0;
   returnItems: string = 'string'; // Placeholder, you can replace it with actual return items
   signatureIn: string = 'string'; // Placeholder, replace it with actual signature
   fuelLevels = ['E', '1/4', '1/2', '3/4', 'F'];
  currentFuelLevel = '1/4';

  vehicle: any;

  selectedItems: any[] = []; // To track selected items
  comments: Comment[] = [];
  newCommentPosition: { x: number, y: number } | null = null;
  newCommentText: string = '';
  selectedComment: Comment | null = null;
  sliderValueOut = 0;
  submitted = false;
  isSubmitting: boolean = false;
  isSliderDisabled = false; // Default state: editable

    formData = {
    fuelOut: this.sliderValueOut,
    mileageOut: this.mileageOut,
    signatureOut: '',
    damageInfoOut: [
      {
        area: 0, // Corresponds to Comment ID
        charge: '', // Charge for the damage
        description: '', // Corresponds to Comment text
      }
    ],
    id: this.log.id, // Replace with actual ID logic
  };







  constructor(

    private storageService: StorageService,
    private transportService: TransportService,
    private vehicleService: VehicleService,
    private toast: ToastrService,
    private modalService: NgbModal,
    private workerService: WorkerService,
    private bookingService: VehicleBookingService,
    private commentService: CommentService,

   ) {
    //this.userType = authService.getUserType();
    this.agencyId =this.storageService.decrypt(localStorage.getItem('agentId'));
   }

  ngOnInit(): void {

    if (this.log.status === 'WAITINGAUTH') {
      this.acknowledgeTerms = true;
    }

    if (this.log.status === 'WAITINGAUTH') {
      this.acknowledgeTerms = true;
    }

    console.log("Log Data:",this.log);
 // Example condition: Disable the slider if log.status is 'complete'
 if (this.log && this.log.status === 'WAITINGUTH') {
  this.isSliderDisabled = true; // Disable the slider
}

// Initialize sliderValueOut from log.fuelOut if available
if (this.log && typeof this.log.fuelOut !== 'undefined') {
  this.sliderValueOut = this.log.fuelOut;
}

    this.emitHandoverData(); // Emit initial data when the component loads

    this.commentService.comments$.subscribe(comments => {
      this.comments = comments;
    });

    const vehicleId = this.log.id; // Replace with dynamic ID if needed
    this.vehicleService.getVehicleById(vehicleId).subscribe({
      next: (data) => {
        // Remove duplicate inventory items by using a Set
        this.mileageOut = data.mileageOut; // Assuming `mileageOut` is part of the API response
        console.log('Mileage Out:', this.mileageOut); // Debug log
        // Check if vehicleInventories exists in the API response
        if (data.vehicle?.vehicleInventories) {
          // Process inventories to include the 'selected' field
          this.vehicleInventories = data.vehicle.vehicleInventories.map(
            (inventory) => ({
              ...inventory,
              selected: this.isChecked(inventory.name), // Logic to determine checked status
            })
          );

          // Log the inventories for debugging
          console.log('Processed Vehicle Inventories:', this.vehicleInventories);
        }

      },
      error: (error: any) => {
        console.error('Error fetching vehicle data:', error);
      }
    });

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


  // Example logic to determine which items are checked (replace with your backend logic)
  isChecked(itemName: string): boolean {
    const preCheckedItems = ['Baby sitter']; // Replace with actual pre-checked item list
    return preCheckedItems.includes(itemName);
  }

  emitHandoverData(): void {
    if (this.log.vehicle?.vehicleInventories) {
      this.vehicleInventories = this.log.vehicle.vehicleInventories.map(
        (inventory) => ({
          ...inventory,
          selected: this.isChecked(inventory.name), // Logic to determine checked status
        })
      );

      const data = {
        fuelLevelOut: this.log.fuelOut,
        mileageOut: this.log.mileageOut,
        inventory: this.vehicleInventories,
        signature: this.savedSignature, // Include the savedSignature


      };
      this.handoverData.emit(data);
      // // Log the inventories for debugging
    }

  }

  handleSubmit(form: NgForm) {

    if (form.valid) {
      this.emitHandoverData(); // Emit updated data on form submission

    }

     // Check if acknowledgment terms are checked
  if (!this.acknowledgeTerms) {
    this.toast.error('You must acknowledge the terms and conditions before dispatching.');
    return;
  }

    if (!form.valid) {
      this.toast.error('Please complete all required fields.');
      return;
    }

    // const formData = {
    //   damageImage: '', // Replace with actual image logic
    //   fuelOut: 0,
    //   id: 11, // Replace with dynamic ID if needed
    //   mileageOut: 0,
    //   signatureOut: '',


    // };

    // Call the appropriate method based on the log's status
    switch (this.log?.status) {
      case 'BOOKED':
        this.submitHandover(this.formData);
        break;

      case 'WAITINGAUTH':
        this.submitReturn(this.formData);
        break;

      // case 'COMPLETE':
      //   this.submitCompleteBooking();
      //   break;

      default:
        this.toast.error('Unknown status. Cannot submit the form.');
        break;
    }
  }

  addDamage() {
    this.formData.damageInfoOut.push({
      area: 0,
      charge: '',
      description: '',
    });
  }

  removeDamage(index: number) {
    this.formData.damageInfoOut.splice(index, 1);
  }



  updateFuelLevel(event: any): void {
    const value = event.target.value;
    this.currentFuelLevel = this.fuelLevels[value];
    console.log(`Fuel level: ${this.currentFuelLevel}`);
  }

// Submit for "AVAILABLE" status
// private submitHandover(formData: any) {
//   const data = {
//     checkoutItems: formData.checkoutItems,
//     // damageItems: formData.damageItems,
//     damageImage: this.damageImage,
//     fuelOut: this.getFractionDisplay(),
//     id: this.log?.id,
//     mileageOut: formData.mileageOut,
//   };

//   this.bookingService.handoverVehicle(data).subscribe(
//     (response) => {
//       console.log('Vehicle returned:', response);
//       this.toast.success('Vehicle marked as dispatched!');
//       this.updated.emit(true);
//       this.refresh();
//     },
//     (error) => {
//       console.log('Failed to mark:', error);
//       this.toast.error('Failed to mark vehicle as dispatched.');
//     }
//   );

//   this.closeModal();
// }

submitHandover(formData: any) {


  // if (!this.damageImage) {
  //   this.toast.error('Damage image is required.');
  //   return;
  // }

  if (!this.getFractionDisplay()) {
    this.toast.error('Fuel out level is required.');
    return;
  }

  if (!formData.mileageOut || formData.mileageOut <= 0) {
    this.toast.error('Mileage out is required and must be greater than 0.');
    return;
  }

  // If validation passes, prepare the payload
  // const data = {
  //   damageImage: this.damageImage,
  //   fuelOut: this.getFractionDisplay(),
  //   id: this.log?.id,
  //   mileageOut: formData.mileageOut,
  // };

  // Call the API to hand over the vehicle
  this.bookingService.handoverVehicle(this.formData).subscribe(
    (response) => {
      console.log('Vehicle returned:', response);
      this.toast.success('Vehicle marked as dispatched!');
      this.updated.emit(true);
      this.refresh();
    },
    (error) => {
      console.log('Failed to mark:', error);
      this.toast.error('Failed to mark vehicle as dispatched.');
    }
  );

  // Close the modal
  this.closeModal();
}


private submitReturn(formData: any){
  const payload = {
    fuelIn: this.fuelIn,
    id: this.log.id,
    mileageIn: this.mileageIn,
    returnItems: formData.returnItems,
    signatureIn: this.signatureIn,
    damageItems: formData.damageItems, // Include the damage items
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
    this.damageImage = ''; // Reset damage image URL
  }
// Array to hold the table rows
damageItems: { area: string; description: string; charge: number }[] = [
  { area: '', description: '', charge: 0 },
];

// Add a new empty row to the table
addRow(): void {
  this.damageItems.push({ area: '', description: '', charge: 0 });
}

// Remove a row from the table
removeRow(index: number): void {
  this.damageItems.splice(index, 1);
}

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
  if (canvas) {
    this.formData.signatureOut = canvas.toDataURL();
  }
  console.log('Image Url:',this.formData.signatureOut),
  modal.close(); // Close the modal
}

// Updates damageInfoOut based on existing comments
updateDamageInfoOut(): void {
  this.formData.damageInfoOut = this.comments.map((comment) => ({
    area: comment.id, // Use Comment ID as the area
    charge: '', // This would be manually filled in later
    description: comment.text // Use Comment text as the description
  }));
}

handleImageClick(event: MouseEvent) {
  if (event.target instanceof HTMLImageElement) {
    const rect = event.target.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    this.newCommentPosition = { x, y };
    event.stopPropagation();
  }
}

// addComment() {
//   if (this.newCommentPosition && this.newCommentText.trim()) {
//     this.commentService.addComment(
//       this.newCommentPosition.x,
//       this.newCommentPosition.y,
//       this.newCommentText
//     );
//     this.cancelNewComment();
//   }
// }

addComment(): void {
  if (this.newCommentPosition && this.newCommentText.trim()) {
    const newComment: Comment = {
      id: this.comments.length + 1, // Generate a unique ID
      x: this.newCommentPosition.x,
      y: this.newCommentPosition.y,
      text: this.newCommentText.trim(),
      timestamp: new Date(),
    };

    // Add the comment to the service
    this.commentService.addComment(
      newComment.x,
      newComment.y,
      newComment.text
    );

    this.newCommentText = '';
    this.newCommentPosition = null;
  }
}

cancelNewComment() {
  this.newCommentPosition = null;
  this.newCommentText = '';
}

selectComment(comment: Comment, event: Event) {
  event.stopPropagation();
  this.selectedComment = comment;
}

deleteComment(id: number) {
  this.commentService.deleteComment(id);
}

updateSliderValueOut(event: Event) {
  this.sliderValueOut = parseInt((event.target as HTMLInputElement).value);
  this.submitted = false;
}

getFractionDisplay(): number {
  switch(this.sliderValueOut) {
    case 0:
      return 0;
    case 1:
      return 1;
    case 2:
      return 2;
    case 3:
      return 3;
    case 4:
      return 4;
    case 5:
      return 5;
    case 6:
      return 6;
    case 7:
      return 7;
    case 8:
      return 8;
    case 9:
      return 9;
    case 10:
      return 10;
    default:
      return 0;
  }
}

submitFraction() {
  this.submitted = true;
  const payload = {
    fraction: this.getFractionDisplay()
  };
  console.log('Submitting fraction:', payload);
}


}
