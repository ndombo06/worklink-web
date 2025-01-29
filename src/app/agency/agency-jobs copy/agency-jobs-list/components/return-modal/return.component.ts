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
  @Input() checkoutItems: string = ''; // Input from backend

  returnForm: FormGroup;
  checkoutForm!: FormGroup;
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
   signatureInName: string = '';

   damageImages: any[] = []; // Stores images
  uploadUrls: string[] = []; // Stores uploaded image URLs





  constructor(
    private fb: FormBuilder,
    private toast: ToastrService,
    private modalService: NgbModal,
    private bookingService: VehicleBookingService,
    private commentService: CommentService,
    private cdr: ChangeDetectorRef,
  ) {
    this.returnForm = this.fb.group({
      fuelIn: [0, [Validators.required, Validators.min(0)]],
      id: [null, Validators.required],
      mileageIn: [null, [Validators.required, Validators.min(0)]],
      signatureIn: ['', Validators.required],
      signatureInName: ['', Validators.required], // Hirer Name field
      damageInfoIn: this.fb.array([]),
      damageImageIn: ['', Validators.required],
      items: this.fb.array([]), // FormArray for checkout items
      extras: this.fb.array([]),       // Stores manually added extras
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


    this.patchCheckoutItems();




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
        signatureInName: this.log.signatureInName || this.returnForm.value.signatureInName,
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


  onFileSelected(event: any): void {
    const files = event.target.files;
    if (files) {
      for (let file of files) {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.damageImages.push({
            file: file,
            previewUrl: e.target.result,
          });
        };
        reader.readAsDataURL(file);
      }
    }
  }

  // Remove an Image
  removeImage(index: number): void {
    this.damageImages.splice(index, 1);
  }

  // Submit Images to Backend
  async submitDamageImages(): Promise<void> {
    if (this.damageImages.length === 0) {
      alert('Please upload at least one image.');
      return;
    }

    const formData = new FormData();
    this.damageImages.forEach((imageObj) => {
      formData.append('files', imageObj.file);
    });

    try {
      const response = await this.bookingService.uploadDamagedImages(formData).toPromise();
      this.uploadUrls = response.fileUrl; // Assume backend returns file URLs
      console.log('Uploaded URLs:', this.uploadUrls);
      alert('Damage images uploaded successfully!');
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Failed to upload damage images.');
    }
  }




  get items(): FormArray {
    return this.returnForm.get('items') as FormArray;
  }

  get extras(): FormArray {
    return this.returnForm.get('extras') as FormArray;
  }

  addExtra(): void {
    this.extras.push(
      this.fb.group({
        extraArea: ['', Validators.required],  // Allow custom input for extra area
        extraDescription: ['', Validators.required], // Custom description
        extraCharge: [0, [Validators.required, Validators.min(0)]], // Charge input
      })
    );
  }

  // ✅ Remove Extras without affecting Damage Info
  removeExtra(index: number): void {
    this.extras.removeAt(index);
  }


  patchCheckoutItems(): void {
    if (this.log && this.log.checkoutItems) {
      // Clear any existing items
      this.items.clear();

      // Split the checkoutItems string from the backend and map to FormArray
      const checkoutItemsArray = this.log.checkoutItems.split(',').map((item: string) => item.trim());
      checkoutItemsArray.forEach((item: string) => {
        this.items.push(
          this.fb.group({
            name: [item], // Item name from backend
            systemChecked: [true], // Pre-checked (disabled)
            userChecked: [false], // User confirmation checkbox
          })
        );
      });

      this.cdr.detectChanges(); // Ensure UI updates
    }
  }



  savesignatureInName(): void {
    const signatureInName = this.returnForm.get('signatureInName')?.value;

    if (!signatureInName || signatureInName.trim() === '') {
      this.toast.error('Hirer name cannot be empty!');
      return;
    }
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
      signatureInName: '',
      damageImageIn: '',
      damageInfoIn: [
        {
          area: '1',
          charge: 50, // Add a charge for the damage
          description: 'It is so big',
        },
      ],
      extras: [
        {
          extraArea: '1',
          extraCharge: 50, // Add a charge for the damage
          extraDescription: 'It is so big',
        },
      ],
    };

    this.returnForm.patchValue({
      fuelIn: initialData.fuelIn,
      id: this.log.id,
      mileageIn: initialData.mileageIn,
      signatureIn: initialData.signatureIn,
      signatureInName: initialData.signatureInName,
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

    initialData.extras.forEach((extra) =>
      this.damageInfoIn.push(
        this.fb.group({
          extraArea: [extra.extraArea, Validators.required],
          extraCharge: [extra.extraCharge, [Validators.required, Validators.min(0)]],
          extraDescription: [extra.extraDescription, Validators.required],
        })
      )
    );
  }



  patchLogData(): void {
    if (this.log) {
      // Patch basic fields
      this.returnForm.patchValue({
        id: this.log.id,
        fuelIn: this.log.fuelIn,
        mileageIn: this.log.mileageIn,
        signatureIn: this.log.signatureIn,
        signatureInName: this.log.signatureInName,
        damageImageIn: this.log.damageImageIn,
      });

      // Patch damageInfoIn
      if (this.log.damageInfoIn) {
        this.damageInfoIn.clear();
        this.log.damageInfoIn.forEach((damage: any) => {
          this.damageInfoIn.push(
            this.fb.group({
              area: [damage.area, Validators.required],
              description: [damage.description, Validators.required],
              charge: [damage.charge, Validators.required],
            })
          );
        });
      }

      // Patch items (check-out items)
      if (this.log.checkoutItems) {
        const checkoutItemsArray = this.log.checkoutItems.split(',').map((item: string) => item.trim());
        this.items.clear();
        checkoutItemsArray.forEach((item: string) => {
          this.items.push(
            this.fb.group({
              name: [item], // Item name from backend
              systemChecked: [true], // System checked (pre-populated, disabled)
              userChecked: [false], // User confirmation checkbox
            })
          );
        });
      }

      this.cdr.detectChanges(); // Ensure the view updates
    }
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

  async captureScreenshot(): Promise<string | null> {
    try {
      const canvas = await html2canvas(this.imageContainer.nativeElement, {
        useCORS: true, // Allows external images
        logging: true, // Debugging logs
        scale: 2, // Higher scale for better resolution
        scrollX: 0, // Prevent scrolling issues
        scrollY: 0,
        windowWidth: document.documentElement.scrollWidth,
        windowHeight: document.documentElement.scrollHeight,
      });
      const base64Image = canvas.toDataURL("image/jpeg");
      const blob = await this.dataURLToBlob(base64Image);
      const file = new File([blob], "annotated-image.jpg", { type: "image/jpeg" });

      // Upload image
      const formData = new FormData();
      formData.append("file", file);
      const response = await this.bookingService.uploadImage(formData).toPromise();

      if (response && response.fileUrl) {
        return response.fileUrl;
      } else {
        console.error("Image upload failed.");
        return null;
      }
    } catch (error) {
      console.error("Error capturing screenshot:", error);
      return null;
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


  // async handleSubmit(): Promise<void> {
  //   try {



  //     const selectedItems = this.items.controls
  //     .filter((control) => control.get('userChecked')?.value)
  //     .map((control) => control.get('name')?.value)
  //     .join(', '); // Convert to comma-separated string

  //     console.log("Starting submission process...");


  //     // Wait for the screenshot to be captured and uploaded
  //     const uploadedImageUrl = await this.captureScreenshot();

  //     console.log("Captured and uploaded image URL:", uploadedImageUrl);


  //     this.returnForm.patchValue({ damageImageIn: uploadedImageUrl });

  //     const formValue = this.returnForm.value;

  //     // Extract only the required fields for the payload
  //     const { fuelIn, id, mileageIn, damageImageIn, signatureIn, damageInfoIn, checkoutItems, signatureInName } = this.returnForm.value;

  //     // Ensure the charge field is a string and set it to an empty string if undefined
  //     const updatedDamageInfoIn = (damageInfoIn || []).map((item: any) => ({
  //       ...item,
  //       charge: item.charge || '', // Default charge to empty string
  //     }));





  //     // Create the payload object
  //     const payload = {
  //       fuelIn,
  //       id,
  //       damageImageIn: uploadedImageUrl, // Ensure it has the updated image
  //       mileageIn,
  //       signatureIn,
  //       signatureInName,
  //       checkoutItems: selectedItems, // Confirmed items
  //       damageInfoIn: updatedDamageInfoIn,
  //     };

  //     // Log the final payload
  //   return  console.log('Form Data to be Submitted (JSON):', JSON.stringify(payload, null, 2));

  //     // Submit the payload
  //     this.bookingService.returnVehicle(payload).subscribe({
  //       next: (response) => {
  //         console.log('Form Submitted Successfully:', response);
  //         this.toast.success('Vehicle handover details submitted successfully!');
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


  async handleSubmit(): Promise<void> {
    try {
        console.log("Starting submission process...");

        const selectedItems = this.items.controls
            .filter((control) => control.get('userChecked')?.value)
            .map((control) => control.get('name')?.value)
            .join(', '); // Convert to comma-separated string

        console.log("Selected Checkout Items:", selectedItems);

        const uploadedImageUrl = await this.captureScreenshot();
        console.log("Captured and uploaded image URL:", uploadedImageUrl);

        this.returnForm.patchValue({ damageImageIn: uploadedImageUrl });

       // ✅ Extract damage info and extras separately
        const damageInfoData = this.damageInfoIn.value.map((item: any) => ({
          area: item.area,
          description: item.description,
          charge: item.charge || 0 // Ensure charge is always a number
      }));

      const extrasData = this.extras.value.map((item: any) => ({
          area: item.extraArea,
          description: item.extraDescription,
          charge: item.extraCharge || 0
      }));


        const { fuelIn, id, mileageIn, signatureIn, signatureInName } = this.returnForm.value;

        const payload = {
            fuelIn,
            id,
            damageImageIn: uploadedImageUrl, // Ensure image is updated
            mileageIn,
            signatureIn,
            signatureInName,
            checkoutItems: selectedItems, // Confirmed checkout items
            damageInfoIn: damageInfoData, // Merged damage info
            extras: extrasData // ✅ Manually added extras
          };

      return  console.log('📌 Final Payload to Submit:', JSON.stringify(payload, null, 2));

        // ✅ Submit to API
        this.bookingService.returnVehicle(payload).subscribe({
            next: (response) => {
                console.log('✅ Form Submitted Successfully:', response);
                this.toast.success('Vehicle handover details submitted successfully!');
            },
            error: (error) => {
                console.error('❌ Error Submitting Form:', error);
                this.toast.error('An error occurred while submitting the form.');
            },
        });

    } catch (error) {
        console.error('❌ Error during submission:', error);
        this.toast.error('An error occurred during the image upload or form submission.');
    }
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
