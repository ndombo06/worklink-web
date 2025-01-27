import { ChangeDetectorRef, Component, ElementRef, EventEmitter, Input, OnChanges, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormArray } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { VehicleBookingService } from 'src/app/shared/services/vehicle-booking.service';
import { Comment } from 'src/app/shared/services/types';
import { CommentService } from 'src/app/shared/services/comment.service';
import html2canvas from 'html2canvas';

@Component({
  selector: 'return-modal',
  templateUrl: './return.component.html',
  styleUrls: ['./return.component.css'],
  standalone: false,
})
export class ReturnComponent implements OnInit,OnChanges {

  @Input() log: any = {}; // Booking log details
  @Output() updated = new EventEmitter<boolean>();
  @ViewChild('signatureCanvas') signatureCanvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('imageContainer', { static: false }) imageContainer!: ElementRef;

  returnForm: FormGroup;
  comments: Comment[] = [];
  newCommentPosition: { x: number; y: number } | null = null;
  newCommentText: string = '';
  selectedComment: Comment | null = null;
  savedSignature: string | null = null;
  private canvasContext: CanvasRenderingContext2D | null = null;
  private drawing = false;
  sliderValueIn: number;
  submitted: boolean;
  vehicleInventories: any;
  isSliderDisabled = false; // Default state: editable
  today: Date = new Date(); // Add today property
  acknowledgeTerms: boolean = false;

   // Editable name state
   hirerName: string = '';
   isEditingName: boolean = false;
   signatureInName: string = '';
   isEditingsignatureInName: boolean = false; // Tracks edit mode for hirer name





  constructor(
    private fb: FormBuilder,
    private toast: ToastrService,
    private modalService: NgbModal,
    private bookingService: VehicleBookingService,
    private commentService: CommentService,
    private cdr: ChangeDetectorRef
  ) {
    this.returnForm = this.fb.group({
      fuelIn: [0, [Validators.required, Validators.min(0)]],
      id: [null, Validators.required],
      mileageIn: [null, [Validators.required, Validators.min(0)]],
      signatureIn: ['', Validators.required],
      signatureInName: ['', Validators.required], // Hirer Name field
      damageInfoIn: this.fb.array([]),
      damageImageIn: ['', Validators.required],
      newCommentText: ['', Validators.required],
      acknowledgeTerms: [false, Validators.requiredTrue],
    });

    this.commentService.comments$.subscribe((comments) => {
      this.comments = comments;
      this.updateDamageInfoIn(); // Update form whenever comments change
    });
  }

  ngOnInit(): void {

    if (!this.returnForm) {
      console.error('returnForm is not initialized.');
      return;
    }

    console.log('Form initialized:', this.returnForm.value);
    console.log("Log Data:",this.log);

      if (this.log.damageImage) {
        console.log('Damage Image URL:', this.log.damageImage);
      } else {
        console.log('Using placeholder image.');
      }


    if (this.log && this.log.status === 'WAITINGAUTH') {
      this.isSliderDisabled = true; // Disable the slider
    }


    this.vehicleInventories = this.log.vehicle.vehicleInventories.map(
      (inventory) => ({
        ...inventory,
        selected: this.isChecked(inventory.name), // Logic to determine checked status
      })
    );
  }

  ngOnChanges(): void {
    if (this.log?.id) {
      console.log('Patching log data to the form:', this.log);
      this.returnForm.patchValue({
        id: this.log.id,
        fuelIn: this.log.fuelIn || this.returnForm.value.fuelIn,
        mileageIn: this.log.mileageIn || this.returnForm.value.mileageIn,
        signatureIn: this.log.signatureIn || this.returnForm.value.signatureIn,
        damageImageIn: this.log.damageImageIn || this.returnForm.value.damageImageIn,

      });

      // Preserve comments or damage info
      if (this.log.damageInfoIn?.length) {
        this.damageInfoIn.clear();
        this.log.damageInfoIn.forEach((damage: any) => {
          this.damageInfoIn.push(
            this.fb.group({
              area: [damage.area, Validators.required],
              charge: [damage.charge, Validators.required],
              description: [damage.description, Validators.required],
            })
          );
        });
      }

      this.cdr.detectChanges(); // Ensure UI updates after patching
    }
  }


toggleEditHirerName(): void {
    if (this.isEditingsignatureInName) {
      const name = this.returnForm.get('signatureInName')?.value;

      if (!name || name.trim() === '') {
        this.toast.error('Hirer name cannot be empty.');
        return;
      }

      this.toast.success('Hirer name saved successfully.');
    }

    // Toggle edit mode
    this.isEditingsignatureInName = !this.isEditingsignatureInName;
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

  editsignatureInName(): void {
    this.isEditingsignatureInName = true;
  }

  savesignatureInName(): void {
    const signatureInName = this.returnForm.get('signatureInName')?.value;

    if (!signatureInName || signatureInName.trim() === '') {
      this.toast.error('Hirer name cannot be empty!');
      return;
    }

    this.isEditingsignatureInName = false;
    this.toast.success('Hirer name saved successfully!');
  }


  isChecked(itemName: string): boolean {
    const preCheckedItems = ['Baby sitter']; // Replace with actual pre-checked item list
    return preCheckedItems.includes(itemName);
  }


// Slider
updateSliderValueIn(event: Event) {
  const value = parseInt((event.target as HTMLInputElement).value,10);
  this.returnForm.get('fuelIn')?.setValue(value);
  console.log('Fuel Level Out Updated:', value);

}



  //Vehicle Image

  get damageInfoIn(): FormArray {
    return this.returnForm.get('damageInfoIn') as FormArray;
  }



  private setInitialFormData(): void {
    const initialData = {
      fuelIn: 8,
      id: 12,
      mileageIn: 433,
      signatureIn: '',
      damageImageIn: '',
      damageInfoIn: [
        {
          area: '1',
          charge: 50, // Add a charge for the damage
          description: 'It is so big',
        },
      ],
    };

    this.returnForm.patchValue({
      fuelIn: initialData.fuelIn,
      id: this.log.id,
      mileageIn: initialData.mileageIn,
      signatureIn: initialData.signatureIn,
      damageImageIn: initialData.damageImageIn,

    });

    initialData.damageInfoIn.forEach((damage) =>
      this.damageInfoIn.push(
        this.fb.group({
          area: [damage.area, Validators.required],
          charge: [damage.charge, [Validators.required, Validators.min(0)]],
          description: [damage.description, Validators.required],
        })
      )
    );
  }


  addDamage(): void {
    this.damageInfoIn.push(
      this.fb.group({
        area: ['', Validators.required],
        charge: ['', Validators.required],
        description: ['', Validators.required],
      })
    );
  }

  removeDamage(index: number): void {
    this.damageInfoIn.removeAt(index); // Remove from FormArray
    this.comments.splice(index, 1); // Optionally remove from comments array
    this.toast.success('Comment removed successfully.');
  }



  // Map comments to form data
  updateDamageInfoIn(): void {
    this.damageInfoIn.clear(); // Clear the existing form array

    this.comments.forEach((comment) => {
      this.damageInfoIn.push(
        this.fb.group({
          area: [comment.id, Validators.required], // Comment ID as area
          charge: [comment.charge || 0, [Validators.required, Validators.min(0)]], // Comment charge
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

      this.newCommentPosition = { x, y }; // Set the position
      console.log('New Comment Position:', this.newCommentPosition);
      event.stopPropagation();
    } else {
      console.error('Click event target is not an image.');
    }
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
      text: this.newCommentText.trim(),
      charge: 0, // Initialize charge as 0
      timestamp: new Date(),
    };

    // Add the comment to the comments array
    this.comments.push(newComment);


  this.damageInfoIn.push(
    this.fb.group({
      area: [newComment.id, Validators.required],
      description: [newComment.text, Validators.required],
      charge: [0, [Validators.required, Validators.min(0)]], // Editable charge
    })
  );

    console.log('Updated damageInfoIn:', this.damageInfoIn.value);


    // Reset the input fields
    this.newCommentText = '';
    this.newCommentPosition = null;

    this.toast.success('Comment added successfully.');
    console.log(this.damageInfoIn)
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
    // Remove from comments array
    this.comments.splice(index, 1);

    // Remove from damageInfoIn FormArray
    this.damageInfoIn.removeAt(index);

    this.toast.success('Comment deleted successfully.');
  }

  dataURLToBlob(dataURL: string): Promise<Blob> {
    return fetch(dataURL)
      .then((res) => res.blob())
      .catch((error) => {
        console.error('Error converting data URL to Blob:', error);
        throw error;
      });
  }

  async captureScreenshot(): Promise<void> {
    try {
      const canvas = await html2canvas(this.imageContainer.nativeElement);
      const base64Image = canvas.toDataURL('image/jpeg');

      const blob = await this.dataURLToBlob(base64Image);
      const file = new File([blob], 'annotated-image.jpg', { type: 'image/jpeg' });
      const formData = new FormData();
      formData.append('file', file);

      const response = await this.bookingService.uploadImage(formData).toPromise();
      if (response && response.fileUrl) {
        this.returnForm.get('damageImageIn')?.setValue(response.fileUrl);
        this.toast.success('Annotated image uploaded successfully!');
      } else {
        this.toast.error('Failed to retrieve uploaded image URL.');
      }
    } catch (error) {
      console.error('Error capturing screenshot:', error);
      this.toast.error('Failed to capture and upload the screenshot.');
    }
  }



  //Signature Mechanism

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
            this.returnForm.get('signatureIn')?.setValue(response.fileUrl);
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




  //Submit the form

  // handleSubmit(): void {
  //   const { fuelIn, id, mileageIn, signatureIn, damageInfoIn, damageImageIn } = this.returnForm.value;

  //   const updatedDamageInfoIn = damageInfoIn.map((item: any) => ({
  //     ...item,
  //     charge: item.charge || 0,
  //   }));

  //   const payload = {
  //     fuelIn,
  //     id,
  //     mileageIn,
  //     signatureIn,
  //     damageImageIn,
  //     damageInfoIn: updatedDamageInfoIn,
  //   };

  //   console.log('Form Data to be Submitted (JSON):', JSON.stringify(payload, null, 2));

  //   this.bookingService.returnVehicle(payload).subscribe({
  //     next: (response) => {
  //       console.log('Form Submitted Successfully:', response);
  //       this.toast.success('Vehicle return details submitted successfully!');
  //     },
  //     error: (error) => {
  //       console.error('Error Submitting Form:', error);
  //       this.toast.error('An error occurred while submitting the form.');
  //     },
  //   });
  // }


  async handleSubmit(): Promise<void> {
    try {
      const formValue = this.returnForm.value;

      // Ensure checkoutItems is populated and is an array
      const selectedInventories = this.vehicleInventories
        .filter((item: any) => item.selected)
        .map((item: any) => item.name)
        .join(', '); // Convert to a comma-separated string

      // Set the selected inventories in the form
      this.returnForm.get('checkoutItems')?.setValue(selectedInventories);

      // Wait for the screenshot to be captured and uploaded
      await this.captureScreenshot();

      // Extract only the required fields for the payload
      const { fuelIn, id, mileageIn, damageImageIn, signatureIn, damageInfoIn, checkoutItems } = this.returnForm.value;

      // Ensure the charge field is a string and set it to an empty string if undefined
      const updatedDamageInfoIn = (damageInfoIn || []).map((item: any) => ({
        ...item,
        charge: item.charge || '', // Default charge to empty string
      }));

      // Create the payload object
      const payload = {
        fuelIn,
        id,
        damageImageIn, // This should now have the uploaded file URL
        mileageIn,
        signatureIn,
        checkoutItems: this.returnForm.get('checkoutItems')?.value || '',
        damageInfoIn: updatedDamageInfoIn,
      };

      // Log the final payload
      console.log('Form Data to be Submitted (JSON):', JSON.stringify(payload, null, 2));

      // Submit the payload
      this.bookingService.returnVehicle(payload).subscribe({
        next: (response) => {
          console.log('Form Submitted Successfully:', response);
          this.toast.success('Vehicle handover details submitted successfully!');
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

   // Edit the name
   editName() {
    this.isEditingName = true;
  }

  // Save the entered name
  saveName() {
    if (this.hirerName.trim()) {
      this.isEditingName = false;
      console.log('Name saved:', this.hirerName); // You can submit this to your backend if required
    }
  }

  // Cancel editing the name
  cancelEditName() {
    this.isEditingName = false;
  }

  //Reset the form

  // resetForm(): void {
  //   this.returnForm.reset();
  //   this.damageInfoIn.clear();
  //   this.comments = [];
  //   this.newCommentText = '';
  //   this.newCommentPosition = null;
  // }
}
