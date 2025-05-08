import { Component, EventEmitter, Input, OnInit, Output, TemplateRef } from '@angular/core';
import { NgForm, ControlValueAccessor, NG_VALUE_ACCESSOR, FormBuilder, FormGroup} from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import jsPDF from 'jspdf';
import { ToastrService } from 'ngx-toastr';
import { CommentService } from 'src/app/shared/services/comment.service';
import { Comment } from 'src/app/shared/services/types';import { StorageService } from 'src/app/shared/services/storage.service';
import { TransportService } from 'src/app/shared/services/transport.service';
import { VehicleBookingService } from 'src/app/shared/services/vehicle-booking.service';
import { VehicleService } from 'src/app/shared/services/vehicle-service';
import { WorkerService } from 'src/app/shared/services/worker.service';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'vehicle-return-modal',
    templateUrl: './vehicle-return-form.component.html',
    styleUrls: ['./vehicle-return-form.component.css'],
    standalone: false
})
export class VehicleReturnComponent implements OnInit {
  @Input('teamLeaderView') teamLeaderView = false ;
  @Input() dataFromParent!: string;
  @Input() log: any;
  @Output() updated = new EventEmitter<boolean>();

  rating = {
    returnedOnTime: null,
    goodCondition: null,
    followedTerms: null,
    rentAgain: null,
    comment: ''
  };
  currency = environment.currency;
  handoverSummary: any; // To store data emitted by the child component

  workers:any;
  // vehicles: any;
  start: any;
  end: any;

  bookedWorkers=[];
  userType: any;
  riskDoc: any;
  extremeRag: Array<String> = ['S','H','M'];
  uploadDoc: boolean = false;
  agencyId: any;
  viewFullDetails: boolean = false;
  mileage: number | null = null;

  inventory: any[] = [];
  sliderValueIn = 0;
  sliderValueOut= 0;

  submitted = false;

  comments: Comment[] = [];
    newCommentPosition: { x: number, y: number } | null = null;
    newCommentText: string = '';
    selectedComment: Comment | null = null;

    today: Date = new Date(); // Add today property






  //Signature fields

  savedSignature: string | null = null; // Holds the saved signature (data URL)
  private canvasContext: CanvasRenderingContext2D | null = null;
  private drawing = false;


  //Handover fields

  // Bind the form data
  fuelLevelOut: number = 1; // Default value at 1/4
  fuelLevelIn: number = 1; // Default value at 1/4
  mileageOut: number =0;
  mileageIn: number= 0;
  checkoutItems = {
    babySitter: false,
    spareWheel: false,
    spannerKit: false,
    emergencyTriangle: false
  };

  damageImage: string;  // The URL of the damage image

   // Initialize necessary form data properties for return
   fuelIn: number = 0;
   returnItems: string = 'string'; // Placeholder, you can replace it with actual return items
   signatureIn: string = 'string'; // Placeholder, replace it with actual signature
   fuelLevels = ['E', '1/4', '1/2', '3/4', 'F'];
   currentFuelLevel = '1/4';

   isSliderDisabled = false; // Default state: editable

   vehicleInventories: any[] = []; // Placeholder for fetched inventories
vehicleProvider: any;
form: FormGroup;
isEditable: boolean = true;
acknowledgeTerms: boolean = false;
isDisabled: boolean = true; // Set this to `true` to disable the div

  constructor(
    private fb: FormBuilder,
    private storageService: StorageService,
    private transportService: TransportService,
    private toast: ToastrService,
    private modalService: NgbModal,
    private vehicleService: VehicleService,
    private workerService: WorkerService,
    private bookingService: VehicleBookingService,
    private commentService: CommentService
   ) {
    //this.userType = authService.getUserType();
    this.agencyId =this.storageService.decrypt(localStorage.getItem('agentId'));
   }

  ngOnInit(): void {

    console.log("Log Data:",this.log);
    console.log('Inventory Items: ', this.inventory);
    console.log('Fuel leveli Out Items: ', this.log.fuelOut);

    const start = this.log.start;
    const end = this.log.end;




    // Ensure log and fuelOut are defined before assigning
   // Example condition: Disable the slider if log.status is 'complete'
   if (this.log && this.log.status === 'WAITINGAUTH') {
    this.isSliderDisabled = true; // Disable the slider
  }

  // Initialize sliderValueOut from log.fuelOut if available
  if (this.log && typeof this.log.fuelOut !== 'undefined') {
    this.sliderValueOut = this.log.fuelOut;
  }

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
       // Initialize the form
       this.form = this.fb.group({
        vehicleProvider: [''] // Initial value for the input
      });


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

  toggleEditVehicleProvider() {
    if (this.isEditable) {
      // Save data (you can add your save logic here)
      const providerName = this.form.get('vehicleProvider')?.value;
      console.log('Saved Name:', providerName);
    }
    // Toggle the isEditable state
    this.isEditable = !this.isEditable;
  }




  handleHandoverData(data: any): void {
    console.log('Received handover data:', data); // Log the received data
    this.handoverSummary = data; // Update the state with the received data
  }

  // Example logic to determine which items are checked (replace with your backend logic)
  isChecked(itemName: string): boolean {
    const preCheckedItems = ['Baby sitter']; // Replace with actual pre-checked item list
    return preCheckedItems.includes(itemName);
  }




  onCheckboxChange(event: any, item: any): void {
    item.selected = event.target.checked; // Update the selected property
    console.log(`${item.name} is ${item.selected ? 'checked' : 'unchecked'}`);
  }



  getData() {
    return {
      mileageIn: this.log?.mileageIn,
      fuelLevelIn: this.log?.fuelLevelIn,
    };
  }


updateSliderValueIn(event: Event) {
  this.sliderValueIn = parseInt((event.target as HTMLInputElement).value);
  this.submitted = false;
}

updateSliderValueOut(event: Event) {
  this.sliderValueOut = parseInt((event.target as HTMLInputElement).value);
  this.submitted = false;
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


  updateFuelLevel(event: any): void {
    const value = event.target.value;
    this.currentFuelLevel = this.fuelLevels[value];
    console.log(`Fuel level: ${this.currentFuelLevel}`);
  }

  // Handle form submission
  handleSubmit(form: NgForm) {
    if (!form.valid) {
      this.toast.error('Please complete all required fields.');
      return;
    }


    // Transform selected inventory items into a comma-separated string
  const checkoutItems = this.inventory
  .filter((item: any) => item.selected) // Only include selected items
  .map((item: any) => item.name) // Extract names
  .join(', '); // Convert to comma-separated string




  // const formData = {
  //   checkoutItems: checkoutItems, // E.g., "Fire Extinguisher, Baby Seater"
  //   damageImage: 'urlofimage', // Replace with actual image logic
  //   fuelOut: this.fuelLevelOut,
  //   id: 11, // Replace with dynamic ID if needed
  //   mileageOut: this.mileageOut
  // };

  // "fuelIn": 0,
  // "id": 0,
  // "mileageIn": 0,
  // "returnItems": "string",
  // "signatureIn": "string"


  const returnData = {
    fuelIn: this.fuelIn,
    id: 0,
    mileageIn: this.mileageIn,
    returnItems: checkoutItems,
    signatureIn: this.signatureIn,
  }

    // Call the appropriate method based on the log's status
    switch (this.log?.status) {
      // case 'BOOKED':
      //   this.submitHandover(formData);
      //   break;s

      case 'WAITINGAUTH':
        this.submitReturn(returnData);
        break;

      // case 'COMPLETE':
      //   this.submitCompleteBooking();
      //   break;

      default:
        this.toast.error('Unknown status. Cannot submit the form.');
        break;
    }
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


// // Submit for "AVAILABLE" status
// private submitHandover(formData: any) {
//   const data = {
//     checkoutItems: formData.checkoutItems,
//     // damageItems: formData.damageItems,
//     damageImage: this.damageImage,
//     fuelOut: this.fuelLevelOut,
//     id: this.log?.id,
//     mileageOut: formData.mileageOut,
//   };

//   this.bookingService.returnVehicle(data).subscribe(
//     (response) => {
//       console.log('Vehicle Complete:', response);
//       this.toast.success('Vehicle marked as Complete!');
//       this.updated.emit(true);
//       this.refresh();
//     },
//     (error) => {
//       console.log('Failed to mark:', error);
//       this.toast.error('Failed to mark vehicle as complete.');
//     }
//   );

//   this.closeModal();
//   this.refresh();
// }

private submitReturn(returnData:any){
  if (!this.acknowledgeTerms) {
    this.toast.error('You must acknowledge the terms and conditions before dispatching.');
    return;
  }

  const payload = {
    fuelIn: this.getFractionDisplay(),
    id: this.log.id,
    mileageIn: this.mileageIn,
    returnItems: returnData.returnItems,
    signatureIn: this.signatureIn
  };

  this.bookingService.returnVehicle(payload).subscribe(
    (response) => {
      console.log('Booking Completed:', response);
      this.toast.success('Booking Returned successfully!');
    },
    (error) => {
      console.error('Error completing booking:', error);
      this.toast.error('There was an error completing the booking!');
    }
  );

  this.closeModal();
  this.refresh();

}


toggleEdit(comment: any) {
  comment.editable = !comment.editable; // Toggle editable state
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



setRating(field: string, value: boolean) {
  this.rating[field] = value;
}

submitRating(modal: any) {
  console.log('Customer Rating:', this.rating);
  modal.close(); // Close the modal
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

addComment() {
  if (this.newCommentPosition && this.newCommentText.trim()) {
    this.commentService.addComment(
      this.newCommentPosition.x,
      this.newCommentPosition.y,
      this.newCommentText
    );
    this.cancelNewComment();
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


}
