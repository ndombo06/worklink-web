import { HttpResponse } from '@angular/common/http';
import { Component, EventEmitter, Input, OnChanges, Output, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { take } from 'rxjs/operators';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { TransportService } from 'src/app/shared/services/transport.service';
import { CompressImageService } from 'src/app/shared/utilities/compress-image';
import { ChangeDetectorRef } from '@angular/core';
import { AuthService } from 'src/app/shared/services/auth.service';
import imageCompression from 'browser-image-compression';
import { NgxImageCompressService } from 'ngx-image-compress';
import { ImageCroppedEvent } from 'ngx-image-cropper';

@Component({
  selector: 'app-photos-tab',
  templateUrl: './photos-tab.component.html',
  styleUrls: ['./photos-tab.component.css'],
  standalone: false
})
export class PhotosTabComponent implements OnChanges {
  @Input() form!: UntypedFormGroup;
  @Input() job: any;
  @Input() tabindex: string = '';
  @Output() formO = new EventEmitter<UntypedFormGroup>();
  @Output() tabindexO = new EventEmitter<string>();

  @ViewChild('cropperModal', { static: false }) cropperModal: any;

  page = 1;
  pageSize = 20;
  totalItems = 0;
  showin = 0;
  first = false;
  last = false;

  userType: string;
  clients: any;
  searchCriteria: string | null = null;
  directorates: any;
  pics: File[] = [];
  selectedImage: any;
  selectedFile!: File;
  imgResult: string = '';
  selectedFiles: File[] = [];
  uploadProgress: number = 0;
  totalUploads: number = 0;
  currentUpload: number = 0;
  imageChangedEvent: any = '';
  croppedImage: any = '';
  filesToCrop: File[] = [];
  currentCropIndex: number = 0;
  cropperModalRef: any;

  constructor(
    private toast: ToastrService,
    private transporService: TransportService,
    private storageService: StorageService,
    private agencyService: AgencyService,
    private fb: UntypedFormBuilder,
    private imageCompress: NgxImageCompressService,
    private router: Router,
    private authService: AuthService,
    private compressImage: CompressImageService,
    private modalService: NgbModal,
    private cdr: ChangeDetectorRef
  ) {
    this.userType = authService.getUserType();
  }

  ngOnChanges(): void {}

  newPage() {
    return this.router.navigate(['/worker/transport']);
  }

  nextTab() {
    this.tabindex = '';
    this.tabindexO.emit(this.tabindex);
    this.formO.emit(this.form);
  }

  prevTab() {
    this.tabindex = 'logs';
    this.tabindexO.emit(this.tabindex);
    this.formO.emit(this.form);
  }

  async compressAndConvertImage() {
    if (!this.selectedFile) {
      console.error('No file selected');
      return;
    }

    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
      fileType: 'image/webp'
    };

    try {
      const compressedFile = await imageCompression(this.selectedFile, options);
      return compressedFile;
    } catch (error) {
      console.error('Error during image compression:', error);
    }
  }

  onChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      if (this.job?.photos?.length + input.files.length > 9) {
        this.toast.error('You can only upload a maximum of 9 images.');
        return;
      }

      for (const image of Array.from(input.files)) {
        this.compressImage.compress(image)
          .pipe(take(1))
          .subscribe(compressedImage => {
            this.pics.push(compressedImage);
            this.ngOnChanges();
          });
      }
    }
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      // Check total number of files that would be uploaded
      if (this.job?.photos?.length + input.files.length > 9) {
        this.toast.error('You can only upload a maximum of 9 images.');
        return;
      }
      this.filesToCrop = Array.from(input.files);
      this.selectedFiles = [];
      this.currentCropIndex = 0;
      this.startCropping();
    }
  }

  startCropping() {
    if (this.currentCropIndex < this.filesToCrop.length) {
      const file = this.filesToCrop[this.currentCropIndex];
      this.imageChangedEvent = { target: { files: [file] } };
      this.cropperModalRef = this.modalService.open(this.cropperModal, { centered: true, size: 'lg' });
    }
  }

  imageCropped(event: ImageCroppedEvent) {
    this.croppedImage = event.base64;
  }

  cropDone() {
    if (this.croppedImage) {
      const croppedFile = this.base64ToFile(this.croppedImage, this.filesToCrop[this.currentCropIndex].name);
      this.selectedFiles.push(croppedFile);
    }
    this.currentCropIndex++;
    this.cropperModalRef.close();
    if (this.currentCropIndex < this.filesToCrop.length) {
      this.startCropping();
    }
  }

  skipCrop() {
    this.selectedFiles.push(this.filesToCrop[this.currentCropIndex]);
    this.currentCropIndex++;
    this.cropperModalRef.close();
    if (this.currentCropIndex < this.filesToCrop.length) {
      this.startCropping();
    }
  }

  base64ToFile(base64: string, filename: string): File {
    const arr = base64.split(',');
    const mime = arr[0].match(/:(.*?);/)![1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  }

  async compressAndUploadFile() {
    if (this.selectedFiles.length === 0) {
      this.toast.warning('No files selected.');
      return;
    }

    const uploadedUrls: string[] = [];

    // First step: Upload all images and collect their URLs
    for (const file of this.selectedFiles) {
      try {
        const imageUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = async (e: any) => {
            try {
              const image = e.target.result;
              const compressedImage = await this.imageCompress.compressFile(image, -1, 50, 50);
              const blob = this.dataURItoBlob(compressedImage);
              const compressedFile = this.blobToFile(blob, file.name);

              const formData = new FormData();
              formData.append('file', compressedFile);

              this.transporService.uploadImage(formData).subscribe({
                next: (data) => {
                  this.currentUpload++;
                  this.uploadProgress = (this.currentUpload / this.totalUploads) * 100;
                  resolve(data.fileUrl);
                },
                error: (error) => reject(error)
              });
            } catch (error) {
              reject(error);
            }
          };
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(file);
        });

        uploadedUrls.push(imageUrl);
      } catch (error) {
        console.error('Error uploading image:', error);
        this.toast.error('Error uploading image');
        return;
      }
    }

    // Second step: Link all uploaded images to the vehicle in a single request
    if (uploadedUrls.length > 0) {
      try {
        const vehicleImageForm = this.fb.group({
          urls: [uploadedUrls],
          vehicleId: [this.job.id]
        });
        
        await this.transporService.uploadVehicleImage(vehicleImageForm.value).toPromise();
        this.toast.info("Successfully uploaded and linked all images.");
        this.selectedFiles = [];
        this.uploadProgress = 0;
        this.modalService.dismissAll();
        this.tabindexO.emit(this.tabindex);
      } catch (error) {
        console.error('Error linking images to vehicle:', error);
        this.toast.error('Error linking images to vehicle');
      }
    }
  }

  dataURItoBlob(dataURI: string): Blob {
    const byteString = atob(dataURI.split(',')[1]);
    const mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
    const arrayBuffer = new ArrayBuffer(byteString.length);
    const intArray = new Uint8Array(arrayBuffer);
    for (let i = 0; i < byteString.length; i++) {
      intArray[i] = byteString.charCodeAt(i);
    }
    return new Blob([intArray], { type: mimeString });
  }

  blobToFile(blob: Blob, fileName: string): File {
    return new File([blob], fileName, { type: blob.type });
  }

  deletePhoto() {
    if (this.selectedImage) {
      this.transporService.deletePhoto(this.selectedImage.id).subscribe(() => {
        this.toast.info("Successfully deleted.");
        this.modalService.dismissAll();
        this.tabindexO.emit(this.tabindex);
      });
    }
  }

  setMain() {
    if (this.selectedImage) {
      this.transporService.setMain(this.selectedImage.id).subscribe(() => {
        this.toast.info("Successfully set as main.");
        this.modalService.dismissAll();
        this.tabindexO.emit(this.tabindex);
      });
    }
  }

  handlePageChange(event: string) {
    if (event === 'next') {
      this.page += 1;
    } else if (event === 'prev' && this.page > 1) {
      this.page -= 1;
    }
  }

  openModal(mod: any, pic: any) {
    this.selectedImage = pic;
    this.modalService.open(mod, { centered: true });
  }
}
