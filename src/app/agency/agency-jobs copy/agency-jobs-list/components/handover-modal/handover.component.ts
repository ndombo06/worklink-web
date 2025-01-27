import { ChangeDetectorRef, Component, ElementRef, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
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
import html2canvas from 'html2canvas';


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
  @ViewChild('imageContainer', { static: false }) imageContainer!: ElementRef;

  agencyId: any;
  vehicleForm: FormGroup;
  signatureOutName: string = '';
  isEditing: boolean = true; // Initially in editing mode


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
  isEditingsignatureOutName: boolean = false; // Tracks edit mode for hirer name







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
    private cdr: ChangeDetectorRef,

   ) {
    this.agencyId =this.storageService.decrypt(localStorage.getItem('agentId'));
    this.vehicleForm = this.fb.group({
      fuelOut: [0, [Validators.required, Validators.min(0)]],
      id: [null, Validators.required],
      mileageOut: [null, [Validators.required, Validators.min(0)]],
      signatureOut: ['', Validators.required],
      signatureOutName: ['', Validators.required], // Hirer Name field
      damageInfoOut: this.fb.array([]),
      damageImage: ['', Validators.required],
      checkoutItems: [''], // Use a simple FormControl to store a comma-separated list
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

    console.log('Log data:', this.log);

    console.log('CheckoutItems FormArray:', this.vehicleForm.get('checkoutItems'));


    this.populateVehicleInventories();


    this.vehicleInventories = this.log.vehicle.vehicleInventories.map(
      (inventory) => ({
        ...inventory,
        selected: this.isChecked(inventory.name), // Logic to determine checked status
      })
    );

  }



  ngAfterViewInit(): void {
    // Trigger change detection to ensure @ViewChild references are updated
    this.cdr.detectChanges();

    if (this.imageContainer) {
      console.log('imageContainer initialized:', this.imageContainer.nativeElement);
    } else {
      console.error('imageContainer is not available after change detection.');
    }

  }

  toggleEditHirerName(): void {
    if (this.isEditingsignatureOutName) {
      const name = this.vehicleForm.get('signatureOutName')?.value;

      if (!name || name.trim() === '') {
        this.toast.error('Hirer name cannot be empty.');
        return;
      }

      this.toast.success('Hirer name saved successfully.');
    }

    // Toggle edit mode
    this.isEditingsignatureOutName = !this.isEditingsignatureOutName;
  }

  populateVehicleInventories(): void {
    if (this.log && this.log.vehicle && this.log.vehicle.vehicleInventories) {
      this.vehicleInventories = this.log.vehicle.vehicleInventories.map((inventory: any) => ({
        ...inventory,
        selected: false, // Add a default selected property
      }));

      console.log('Populated Vehicle Inventories:', this.vehicleInventories);
    } else {
      console.error('No vehicle inventories found in log data.');
    }
  }


  toggleInventorySelection(index: number): void {
    const inventory = this.vehicleInventories[index];
    if (inventory) {
      inventory.selected = !inventory.selected;

      // Get all selected inventories
      const selectedInventories = this.vehicleInventories
        .filter((inv) => inv.selected)
        .map((inv) => inv.name) // Map to inventory names
        .join(', ');

      // Update the form control value
      this.vehicleForm.get('checkoutItems')?.setValue(selectedInventories);

      console.log('Updated Checkout Items:', this.vehicleForm.get('checkoutItems')?.value);
    }
  }


  isChecked(itemName: string): boolean {
    const preCheckedItems = ['Baby sitter']; // Replace with actual pre-checked item list
    return preCheckedItems.includes(itemName);
  }


  initForm(){
    this.vehicleForm = this.fb.group({
      fuelOut: [0, [Validators.required, Validators.min(0)]],
      id: this.log.id,
      checkoutItems: [''], // Initialize with an empty string
      mileageOut: [null, [Validators.required, Validators.min(0)]],
      signatureOut: ['', Validators.required],
      damageImage: ['', Validators.required],
      signatureOutName: ['', Validators.required],
      damageInfoOut: this.fb.array([]),
      newCommentText: ['', Validators.required], // Add this
      acknowledgeTerms: [false, Validators.requiredTrue],
    });
  }



// Method to enable edit mode
editsignatureOutName(): void {
  this.isEditingsignatureOutName = true;
}

// Method to save hirer name and exit edit mode
savesignatureOutName(): void {
  const signatureOutName = this.vehicleForm.get('signatureOutName')?.value;

  if (!signatureOutName || signatureOutName.trim() === '') {
    this.toast.error('Hirer name cannot be empty!');
    return;
  }

  this.isEditingsignatureOutName = false;
  this.toast.success('Hirer name saved successfully!');
}



updateSliderValueOut(event: Event) {
  const value = parseInt((event.target as HTMLInputElement).value,10);
  this.vehicleForm.get('fuelOut')?.setValue(value);
  console.log('Fuel Level Out Updated:', value);

}

get damageInfoOut(): FormArray {
  return this.vehicleForm.get('damageInfoOut') as FormArray;
}



private setInitialFormData(): void {
  const initialData = {
    fuelOut: 8,
    id: 12,
    mileageOut: 433,
    damageImage: '',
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
    damageImage: initialData.damageImage,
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
        charge: ['To be determined by the return form', Validators.required], // Placeholder for charge
        description: [comment.text, Validators.required], // Comment text as description
      })
    );
  });
}


handleImageClick(event: MouseEvent): void {
  if (!this.imageContainer) {
    console.error('imageContainer is not available.');
    return;
  }

  const containerElement = this.imageContainer.nativeElement;

  const rect = containerElement.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  this.newCommentPosition = { x, y };

  console.log('Click Position Relative to Container:', { x, y });
  event.stopPropagation();
}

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
    text: this.newCommentText.trim(), // Assign the text input
    timestamp: new Date(),
  };

  console.log('New Comment Text:', this.newCommentText); // Debugging line

  // Add the comment to the comments array
  this.comments.push(newComment);

  // Add the comment to the damageInfoOut FormArray
  const damageInfoOut = this.vehicleForm.get('damageInfoOut') as FormArray;
  damageInfoOut.push(
    this.fb.group({
      area: [newComment.id, Validators.required], // Use comment ID for the area
      charge: ['To be determined', Validators.required], // Placeholder for charge
      description: [newComment.text, Validators.required], // Assign the description from newComment.text
    })
  );

  console.log('Updated damageInfoOut:', damageInfoOut.value); // Debugging line

  // Reset the input fields
  this.newCommentText = '';
  this.newCommentPosition = null;

  this.toast.success('Comment added successfully.');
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




// const file = new File([blob], 'signature.jpg', { type: 'image/jpeg' });
//     const formData = new FormData();
//     formData.append('file', file);

//     // Call API to upload the signature
//     this.bookingService.uploadSignature(formData).subscribe({
//       next: (response) => {
//         if (response && response.fileUrl) {
//           this.vehicleForm.get('signatureOut')?.setValue(response.fileUrl);
//           console.log('Signature URL saved:', response.fileUrl);
//           this.toast.success('Signature saved and uploaded successfully!');
//         } else {
//           console.error('API response does not contain fileUrl:', response);
//           this.toast.error('Failed to retrieve the signature URL.');
//         }
//         modal.close();
//       },
//       error: (error) => {
//         console.error('Error uploading signature:', error);
//         this.toast.error('Failed to upload the signature.');
//       },
//     });
//   }, 'image/jpeg');

dataURLToBlob(dataURL: string): Promise<Blob> {
  return fetch(dataURL)
    .then((res) => res.blob())
    .catch((error) => {
      console.error('Error converting data URL to Blob:', error);
      throw error;
    });
}


captureScreenshot(): Promise<void> {
  return new Promise((resolve, reject) => {
    const container = this.imageContainer.nativeElement;

    html2canvas(container)
      .then((canvas) => {
        const base64Image = canvas.toDataURL('image/jpeg'); // Convert to Base64 JPEG
        console.log('Screenshot as Base64:', base64Image);

        // Convert the Base64 image to a Blob
        this.dataURLToBlob(base64Image).then((blob) => {
          const file = new File([blob], 'annotated-image.jpg', { type: 'image/jpeg' });
          const formData = new FormData();
          formData.append('file', file);

          // Call API to upload the annotated image
          this.bookingService.uploadImage(formData).subscribe({
            next: (response) => {
              if (response && response.fileUrl) {
                this.vehicleForm.get('damageImage')?.setValue(response.fileUrl); // Save the file URL to the form
                console.log('Annotated Image URL saved:', response.fileUrl);
                this.toast.success('Annotated image saved and uploaded successfully!');
                resolve(); // Resolve the promise
              } else {
                console.error('API response does not contain fileUrl:', response);
                this.toast.error('Failed to retrieve the image URL.');
                reject('Failed to retrieve fileUrl');
              }
            },
            error: (error) => {
              console.error('Error uploading annotated image:', error);
              this.toast.error('Failed to upload the annotated image.');
              reject(error); // Reject the promise
            },
          });
        });
      })
      .catch((error) => {
        console.error('Error capturing screenshot:', error);
        reject(error); // Reject the promise
      });
  });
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

  // Set the canvas background to white
  this.canvasContext.fillStyle = 'white';
  this.canvasContext.fillRect(0, 0, canvas.width, canvas.height);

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

saveSignature(modal: any): void {
  if (!this.signatureCanvasRef) {
    this.toast.error('Signature canvas is not initialized.');
    return;
  }

  const canvas = this.signatureCanvasRef.nativeElement;

  // Convert canvas to Blob as JPG
  canvas.toBlob((blob) => {
    if (!blob) {
      this.toast.error('Failed to generate signature image.');
      return;
    }

    const file = new File([blob], 'signature.jpg', { type: 'image/jpeg' });
    const formData = new FormData();
    formData.append('file', file);

    // Call API to upload the signature
    this.bookingService.uploadSignature(formData).subscribe({
      next: (response) => {
        if (response && response.fileUrl) {
          this.savedSignature = response.fileUrl; // Update savedSignature with the uploaded file URL
          this.vehicleForm.get('signatureOut')?.setValue(response.fileUrl);
          console.log('Signature URL saved:', response.fileUrl);
          this.toast.success('Signature saved and uploaded successfully!');
        } else {
          console.error('API response does not contain fileUrl:', response);
          this.toast.error('Failed to retrieve the signature URL.');
        }
        modal.close();
      },
      error: (error) => {
        console.error('Error uploading signature:', error);
        this.toast.error('Failed to upload the signature.');
      },
    });
  }, 'image/jpeg');
}





// async handleSubmit(): Promise<void> {
//   try {

//     const formValue = this.vehicleForm.value;

//     // Extract selected inventories
//     const selectedInventories = formValue.checkoutItems
//       .filter((item: any) => item.selected)
//       .map((item: any) => item.name)
//       .join(', '); // Convert to comma-separated string

//     // Wait for the screenshot to be captured and uploaded
//     await this.captureScreenshot();

//     // Extract only the required fields for the payload
//     const { fuelOut, id, mileageOut, damageImage, signatureOut, damageInfoOut,checkoutItems } = this.vehicleForm.value;

//     // Ensure the charge field is a string and set it to an empty string if undefined
//     const updatedDamageInfoOut = damageInfoOut.map((item: any) => ({
//       ...item,
//       charge: item.charge || '', // Default charge to empty string
//     }));

//     // Create the payload object
//     const payload = {
//       fuelOut,
//       id,
//       damageImage, // This should now have the uploaded file URL
//       mileageOut,
//       signatureOut,
//       checkoutItems,
//       damageInfoOut: updatedDamageInfoOut,
//       ...formValue,
//     };

//     // Final payload


//     console.log('Form Data to be Submitted (JSON):', JSON.stringify(payload, null, 2));

//     this.bookingService.handoverVehicle(payload).subscribe({
//       next: (response) => {
//         console.log('Form Submitted Successfully:', response);
//         this.toast.success('Vehicle handover details submitted successfully!');
//         this.resetForm();
//       },
//       error: (error) => {
//         console.error('Error Submitting Form:', error);
//         this.toast.error('An error occurred while submitting the form.');
//       },
//     });
//   } catch (error) {
//     console.error('Error during submission:', error);
//     this.toast.error('An error occurred during the image upload or form submission.');
//   }
// }

displayPayload(): void {
  try {
    const formValue = this.vehicleForm.value;

    // Ensure checkoutItems is populated and is an array
    const selectedInventories = this.vehicleInventories
      .filter((item: any) => item.selected)
      .map((item: any) => item.name)
      .join(', '); // Convert to a comma-separated string

    // Set the selected inventories in the form
    this.vehicleForm.get('checkoutItems')?.setValue(selectedInventories);

    // Extract only the required fields for the payload
    const { fuelOut, id, mileageOut, damageImage, signatureOut, damageInfoOut, checkoutItems } = this.vehicleForm.value;

    // Ensure the charge field is a string and set it to an empty string if undefined
    const updatedDamageInfoOut = (damageInfoOut || []).map((item: any) => ({
      ...item,
      charge: item.charge || '', // Default charge to empty string
    }));

    // Create the payload object
    const payload = {
      fuelOut,
      id,
      damageImage, // This should now have the uploaded file URL
      mileageOut,
      signatureOut,
      checkoutItems: this.vehicleForm.get('checkoutItems')?.value || '',
      damageInfoOut: updatedDamageInfoOut,
    };

    // Log the payload to the console
    console.log('Payload to be submitted:', JSON.stringify(payload, null, 2));
    this.toast.info('Payload displayed in console.');

  } catch (error) {
    console.error('Error while displaying payload:', error);
    this.toast.error('An error occurred while preparing the payload.');
  }
}


async handleSubmit(): Promise<void> {
  try {
    const formValue = this.vehicleForm.value;

    // Ensure checkoutItems is populated and is an array
    const selectedInventories = this.vehicleInventories
      .filter((item: any) => item.selected)
      .map((item: any) => item.name)
      .join(', '); // Convert to a comma-separated string

    // Set the selected inventories in the form
    this.vehicleForm.get('checkoutItems')?.setValue(selectedInventories);

    // Wait for the screenshot to be captured and uploaded
    await this.captureScreenshot();

    // Extract only the required fields for the payload
    const { fuelOut, id, mileageOut, damageImage, signatureOut, damageInfoOut, checkoutItems } = this.vehicleForm.value;

    // Ensure the charge field is a string and set it to an empty string if undefined
    const updatedDamageInfoOut = (damageInfoOut || []).map((item: any) => ({
      ...item,
      charge: item.charge || '', // Default charge to empty string
    }));

    // Create the payload object
    const payload = {
      fuelOut,
      id,
      damageImage, // This should now have the uploaded file URL
      mileageOut,
      signatureOut,
      checkoutItems: this.vehicleForm.get('checkoutItems')?.value || '',
      damageInfoOut: updatedDamageInfoOut,
    };

    // Log the final payload
    // return console.log('Form Data to be Submitted (JSON):', JSON.stringify(payload, null, 2));

    // Submit the payload
    this.bookingService.handoverVehicle(payload).subscribe({
      next: (response) => {
        console.log('Form Submitted Successfully:', response);
        this.toast.success('Vehicle handover details submitted successfully!');
        this.resetForm();
      },
      error: (error) => {
        console.error('Error Submitting Form:', error);
        this.toast.error('An error occurred while submitting the form.');
      },
    });
  } catch (error) {
    console.error('Error during submission:', error);
    this.toast.error('An error occurred during the image upload or form submission.');
  }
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
