import { Component, ElementRef, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { NgForm, ControlValueAccessor, NG_VALUE_ACCESSOR, FormGroup, UntypedFormBuilder, FormBuilder, Validators, FormArray} from '@angular/forms';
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
    selector: 'handover-modal',
    templateUrl: './handover.component.html',
    styleUrls: ['./handover.component.css'],
    standalone: false
})
export class HandOverComponent implements OnInit {
  @Input('teamLeaderView') teamLeaderView = false ;
  @Input() dataFromParent!: string;
  @Input() log: any = {}; // Initialize with a default value
  @Output() updated = new EventEmitter<boolean>();
  @Input() inventory: any[];
  @Output() handoverData = new EventEmitter<any>(); // Emits data to the parent
  @ViewChild('signatureCanvas') signatureCanvasRef!: ElementRef<HTMLCanvasElement>;

  agencyId: any;
  vehicleForm: FormGroup;


  comments: Comment[] = []; // Holds the list of comments
  newCommentPosition: { x: number; y: number } | null = null;
  newCommentText: string = '';
  selectedComment: Comment | null = null;

  savedSignature: string | null = null; // To store the signature as a data URL
  private canvasContext: CanvasRenderingContext2D | null = null;
  private drawing = false;

  vehicleInventories: any[] = []; // Placeholder for fetched inventories
  today: Date = new Date(); // Add today property
  acknowledgeTerms: boolean = false;







  constructor(

    private storageService: StorageService,
    private transportService: TransportService,
    private vehicleService: VehicleService,
    private toast: ToastrService,
    private fb: FormBuilder,
    private modalService: NgbModal,
    private workerService: WorkerService,
    private bookingService: VehicleBookingService,
    private commentService: CommentService,

   ) {
    this.agencyId =this.storageService.decrypt(localStorage.getItem('agentId'));
    this.vehicleForm = this.fb.group({
      fuelOut: [0, [Validators.required, Validators.min(0)]],
      id: [null, Validators.required],
      mileageOut: [null, [Validators.required, Validators.min(0)]],
      signatureOut: ['', Validators.required],
      damageInfoOut: this.fb.array([]),
      newCommentText: ['', Validators.required], // Add this
      acknowledgeTerms: [false, Validators.requiredTrue],
    });


    this.commentService.comments$.subscribe((comments) => {
      this.comments = comments;
      this.updateDamageInfoOut(); // Update the form whenever comments change
    });
  }

  ngOnInit(): void {
    this.initForm();
    console.log(this.vehicleForm.value);
console.log(this.vehicleForm.status);

    this.vehicleInventories = this.log.vehicle.vehicleInventories.map(
      (inventory) => ({
        ...inventory,
        selected: this.isChecked(inventory.name), // Logic to determine checked status
      })
    );

  }

  isChecked(itemName: string): boolean {
    const preCheckedItems = ['Baby sitter']; // Replace with actual pre-checked item list
    return preCheckedItems.includes(itemName);
  }


  initForm(){
    this.vehicleForm = this.fb.group({
      fuelOut: [0, [Validators.required, Validators.min(0)]],
      id: this.log.id,
      mileageOut: [null, [Validators.required, Validators.min(0)]],
      signatureOut: ['', Validators.required],
      damageInfoOut: this.fb.array([]),
      newCommentText: ['', Validators.required], // Add this
      acknowledgeTerms: [false, Validators.requiredTrue],
    });
  }

  // updateFuelLevel(event: any): void {
  //   const value = event.target.value;
  //   this.currentFuelLevel = this.fuelLevels[value];
  //   console.log(`Fuel level: ${this.currentFuelLevel}`);
  // }


updateSliderValueOut(event: Event) {
  const value = parseInt((event.target as HTMLInputElement).value,10);
  this.vehicleForm.get('fuelOut')?.setValue(value);
  console.log('Fuel Level Out Updated:', value);

}

// getFractionDisplay(): number {
//   switch(this.vehicleForm.fuelOut) {
//     case 0:
//       return 0;
//     case 1:
//       return 1;
//     case 2:
//       return 2;
//     case 3:
//       return 3;
//     case 4:
//       return 4;
//     case 5:
//       return 5;
//     case 6:
//       return 6;
//     case 7:
//       return 7;
//     case 8:
//       return 8;
//     case 9:
//       return 9;
//     case 10:
//       return 10;
//     default:
//       return 0;
//   }
// }

// submitFraction() {
//   this.submitted = true;
//   const payload = {
//     fraction: this.getFractionDisplay()
//   };
//   console.log('Submitting fraction:', payload);
// }


get damageInfoOut(): FormArray {
  return this.vehicleForm.get('damageInfoOut') as FormArray;
}



private setInitialFormData(): void {
  const initialData = {
    fuelOut: 8,
    id: 12,
    mileageOut: 433,
    signatureOut: '',
    damageInfoOut: [
      {
        area: '1',
        charge: 'Big dent',
        description: 'It is so big',
      },
    ],
  };

  this.vehicleForm.patchValue({
    fuelOut: initialData.fuelOut,
    id: this.log.id,
    mileageOut: initialData.mileageOut,
    signatureOut: initialData.signatureOut,
  });

  initialData.damageInfoOut.forEach((damage) =>
    this.damageInfoOut.push(
      this.fb.group({
        area: [damage.area, Validators.required],
        charge: [damage.charge, Validators.required],
        description: [damage.description, Validators.required],
      })
    )
  );
}


addDamage(): void {
  this.damageInfoOut.push(
    this.fb.group({
      area: ['', Validators.required],
      charge: ['', Validators.required],
      description: ['', Validators.required],
    })
  );
}

removeDamage(index: number): void {
  this.damageInfoOut.removeAt(index);
}


// Map comments to form data
updateDamageInfoOut(): void {
  this.damageInfoOut.clear(); // Clear the existing form array

  this.comments.forEach((comment) => {
    this.damageInfoOut.push(
      this.fb.group({
        area: [comment.id, Validators.required], // Comment ID as area
        charge: ['', Validators.required], // Placeholder for charge
        description: [comment.text, Validators.required], // Comment text as description
      })
    );
  });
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
  if (!this.newCommentPosition || !this.newCommentText.trim()) {
    this.toast.error('Please provide a valid comment and position.');
    return;
  }

  // Create a new comment object
  const newComment = {
    id: this.comments.length + 1, // Generate a unique ID
    x: this.newCommentPosition.x,
    y: this.newCommentPosition.y,
    text: this.newCommentText.trim(),
    timestamp: new Date(),
  };

  // Add the comment to the comments array
  this.comments.push(newComment);

  // Add the comment to the damageInfoOut FormArray
  const damageInfoOut = this.vehicleForm.get('damageInfoOut') as FormArray;
  damageInfoOut.push(
    this.fb.group({
      area: [newComment.id, Validators.required], // Use comment ID for the area
      charge: [null], // Placeholder for charge
      description: [newComment.text, Validators.required], // Comment text as description
    })
  );

  console.log('Updated damageInfoOut:', damageInfoOut.value);


  // Reset the input fields
  this.newCommentText = '';
  this.newCommentPosition = null;

  this.toast.success('Comment added successfully.');
  console.log(damageInfoOut)
}



cancelNewComment() {
  this.newCommentPosition = null;
  this.newCommentText = '';
}

selectComment(comment: Comment, event: Event) {
  event.stopPropagation();
  this.selectedComment = comment;
}

deleteComment(index: number): void {
  // Remove from comments list
  this.comments.splice(index, 1);

  // Remove from damageInfoOut FormArray
  const damageInfoOut = this.vehicleForm.get('damageInfoOut') as FormArray;
  damageInfoOut.removeAt(index);

  this.toast.success('Comment deleted successfully.');
}


openSignatureModal(modal: any): void {
  const modalRef = this.modalService.open(modal, { size: 'lg', centered: true });

  modalRef.result.then(
    (result) => {
      console.log(`Modal closed with: ${result}`);
    },
    (reason) => {
      console.log(`Modal dismissed with reason: ${reason}`);
    }
  );

  // Delay to ensure modal content is rendered before initializing the canvas
  setTimeout(() => {
    if (this.signatureCanvasRef) {
      this.initializeCanvas();
    } else {
      console.error('Canvas element not found.');
    }

    // Set focus to the modal dialog for accessibility
    const modalDialog = document.querySelector('.modal-dialog');
    if (modalDialog) {
      (modalDialog as HTMLElement).focus();
    }
  }, 100); // Adjust the delay if needed
}




closeModal(): void {
  this.modalService.dismissAll();
}

initializeCanvas(): void {
  if (!this.signatureCanvasRef) {
    console.error('Canvas element is not defined.');
    return;
  }

  const canvas = this.signatureCanvasRef.nativeElement;
  this.canvasContext = canvas.getContext('2d');

  if (!this.canvasContext) {
    console.error('Failed to get canvas context.');
    return;
  }

  // Attach event listeners for drawing
  canvas.addEventListener('mousedown', this.startDrawing.bind(this));
  canvas.addEventListener('mousemove', this.draw.bind(this));
  canvas.addEventListener('mouseup', this.stopDrawing.bind(this));
  canvas.addEventListener('mouseleave', this.stopDrawing.bind(this));
}



startDrawing(event: MouseEvent): void {
  if (!this.canvasContext) return;
  this.drawing = true;
  const rect = this.signatureCanvasRef.nativeElement.getBoundingClientRect();
  this.canvasContext.beginPath();
  this.canvasContext.moveTo(event.clientX - rect.left, event.clientY - rect.top);
}

draw(event: MouseEvent): void {
  if (!this.drawing || !this.canvasContext) return;
  const rect = this.signatureCanvasRef.nativeElement.getBoundingClientRect();
  this.canvasContext.lineTo(event.clientX - rect.left, event.clientY - rect.top);
  this.canvasContext.strokeStyle = 'black';
  this.canvasContext.lineWidth = 2;
  this.canvasContext.stroke();
}

stopDrawing(): void {
  this.drawing = false;
}

clearSignature(): void {
  if (!this.canvasContext) return;
  this.canvasContext.clearRect(0, 0, this.signatureCanvasRef.nativeElement.width, this.signatureCanvasRef.nativeElement.height);
}

saveSignature(modal): void {
  if (!this.signatureCanvasRef) {
    this.toast.error('Signature canvas is not initialized.');
    return;
  }

  const canvas = this.signatureCanvasRef.nativeElement;
  this.savedSignature = canvas.toDataURL('image/png'); // Save the signature as a data URL

  // Set the value of the signatureOut field in the form
  this.vehicleForm.get('signatureOut')?.setValue(this.savedSignature);

  console.log('Signature Saved:', this.savedSignature);
  console.log('Signature Out (form control):', this.vehicleForm.get('signatureOut')?.value);

  this.toast.success('Signature saved successfully!');
  modal.close();
}



// handleSubmit(): void {

//   // if (!this.acknowledgeTerms) {
//   //   this.toast.error('You must acknowledge the terms and conditions before dispatching.');
//   //   return;
//   // }

//   // // Validate the form before submission
//   // if (this.vehicleForm.invalid) {
//   //   this.toast.error('Please fill in all required fields.');
//   //   return;
//   // }

//   // // Ensure the signature is captured
//   // if (!this.savedSignature) {
//   //   this.toast.error('Please provide a signature before submitting.');
//   //   return;
//   // }

//   // Prepare the payload
//   const formData = {
//     ...this.vehicleForm.value,
//     signatureOut: this.savedSignature, // Add the captured signature
//   };

//   console.log('Submitting Form Data:', formData);

//   // Call the API
//   this.bookingService.handoverVehicle(formData).subscribe({
//     next: (response) => {
//       console.log('Form Submitted Successfully:', response);
//       this.toast.success('Vehicle handover details submitted successfully!');
//       this.resetForm(); // Reset the form after successful submission
//     },
//     error: (error) => {
//       console.error('Error Submitting Form:', error);
//       this.toast.error('An error occurred while submitting the form.');
//     },
//   });
// }

handleSubmit(): void {
  // Extract only the required fields for the payload
  const { fuelOut, id, mileageOut, signatureOut, damageInfoOut } = this.vehicleForm.value;

  // Ensure the charge field is a string and set it to an empty string if undefined
  const updatedDamageInfoOut = damageInfoOut.map((item: any) => ({
    ...item,
    charge: item.charge || '', // Default charge to empty string
  }));

  // Create the payload object
  const payload = {
    fuelOut,
    id,
    mileageOut,
    signatureOut,
    damageInfoOut: updatedDamageInfoOut, // Update the damageInfoOut field
  };

  // Convert the payload to JSON and log it
  console.log('Form Data to be Submitted (JSON):', JSON.stringify(payload, null, 2));

  // Call the backend API
  this.bookingService.handoverVehicle(payload).subscribe({
    next: (response) => {
      console.log('Form Submitted Successfully:', response);
      this.toast.success('Vehicle handover details submitted successfully!');
      this.resetForm(); // Reset the form after successful submission
    },
    error: (error) => {
      console.error('Error Submitting Form:', error);
      this.toast.error('An error occurred while submitting the form.');
    },
  });
}



resetForm(): void {
  this.vehicleForm.reset(); // Reset the main form
  this.damageInfoOut.clear(); // Clear the dynamic FormArray
  this.savedSignature = null; // Clear the saved signature
  this.comments = []; // Clear the comments list
  this.newCommentText = '';
  this.newCommentPosition = null;
}

}
