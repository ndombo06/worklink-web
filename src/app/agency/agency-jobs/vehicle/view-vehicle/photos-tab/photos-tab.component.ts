import { HttpResponse } from '@angular/common/http';
import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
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
  selectedFiles: File[] = []; // Store multiple selected files
  imgResult: string = '';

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

  // Handle file selection
  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      const files = Array.from(input.files);
      if (this.job?.photos?.length + files.length > 9) {
        this.toast.error('You can only upload a maximum of 9 images.');
        return;
      }
      this.selectedFiles = files;
    }
  }

  async compressAndUploadFiles(): Promise<void> {
    if (!this.selectedFiles.length) {
      this.toast.warning('No files selected.');
      return;
    }

    for (const file of this.selectedFiles) {
      try {
        const compressedFile = await this.compressImageFile(file);
        const formData = new FormData();
        formData.append('file', compressedFile);

        // API call to upload
        this.transporService.uploadImage(formData).subscribe((data: any) => {
          const bankForm = this.fb.group({
            url: [data.fileUrl],
            vehicleId: [this.job.id]
          });
          this.transporService.uploadVehicleImage(bankForm.value).subscribe(() => {
            this.toast.info('Successfully uploaded.');
            this.modalService.dismissAll();
            this.tabindexO.emit(this.tabindex);
          });
        });
      } catch (error) {
        this.toast.error('Error uploading file: ' + file.name);
        console.error('Error:', error);
      }
    }

    // Clear selected files after upload
    this.selectedFiles = [];
  }

  async compressImageFile(file: File): Promise<File> {
    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
      fileType: 'image/webp'
    };

    try {
      const compressedFile = await imageCompression(file, options);
      return new File([compressedFile], file.name, { type: compressedFile.type });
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
            this.cdr.detectChanges();
          });
      }
    }
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.selectedFile = input.files[0];
    }
  }

  compressAndUploadFile() {
    if (this.selectedFile) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const image = e.target.result;
        this.imageCompress.compressFile(image, -1, 50, 50).then((compressedImage: string) => {
          this.imgResult = compressedImage;
          const blob = this.dataURItoBlob(compressedImage);
          const file = this.blobToFile(blob, this.selectedFile.name);
          this.pics.push(file);

          const formData = new FormData();
          formData.append('file', file);

          this.transporService.uploadImage(formData).subscribe(data => {
            const bankForm = this.fb.group({
              url: [data.fileUrl],
              vehicleId: [this.job.id]
            });
            this.transporService.uploadVehicleImage(bankForm.value).subscribe(() => {
              this.toast.info("Successfully uploaded.");
              this.modalService.dismissAll();
              this.tabindexO.emit(this.tabindex);
            });
          });
        });
      };
      reader.readAsDataURL(this.selectedFile);
    } else {
      this.toast.warning('No file selected.');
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

  deletePhoto(): void {
    if (this.selectedImage) {
      this.transporService.deletePhoto(this.selectedImage.id).subscribe(() => {
        this.toast.info('Successfully deleted.');
        this.modalService.dismissAll();
        this.tabindexO.emit(this.tabindex);
      });
    }
  }

  setMain(): void {
    if (this.selectedImage) {
      this.transporService.setMain(this.selectedImage.id).subscribe(() => {
        this.toast.info('Successfully set as main.');
        this.modalService.dismissAll();
        this.tabindexO.emit(this.tabindex);
      });
    }
  }

  openModal(mod: any, pic: any): void {
    this.selectedImage = pic;
    this.modalService.open(mod, { centered: true });
  }
}
