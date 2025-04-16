import { Component, effect, inject, OnInit, resource, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BookingsTabComponent } from "./bookings-tab/bookings-tab.component";
import { DocumentsTabComponent } from "./documents-tab/documents-tab.component";
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ClientService } from 'src/app/shared/services/client.service';
import { lastValueFrom, map } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'app-client-details',
    templateUrl: './client-details.component.html',
    styleUrls: ['./client-details.component.css'],
    standalone: true,
    imports: [CommonModule, BookingsTabComponent, DocumentsTabComponent, ReactiveFormsModule, RouterModule]
})
export class ClientDetailsComponent implements OnInit {
    clientService = inject(ClientService)
    private toastr = inject(ToastrService);
    private route = inject(ActivatedRoute);
    private modalService = inject(NgbModal);
    private fb = inject(FormBuilder);

    clientId = toSignal(this.route.params.pipe(map(params => params['id'])), { requireSync: true });
    selectedTab = signal<'BOOKINGS' | 'DOCUMENTS'>('BOOKINGS');
    isAddingDocument = signal(false);
    showValidationErrors = false;

    clientResource = resource({
        request: () => ({ clientId: this.clientId() }),
        loader: async ({ request: { clientId } }) => lastValueFrom(this.clientService.getClientById(clientId))
    })

    loading = this.clientResource.isLoading;
    client = this.clientResource.value;
    error = this.clientResource.error;

    documentForm: FormGroup;
    selectedFile: File | null = null;

    constructor() {
        effect(() => {
            if (this.error()) {
                console.error("Error fetching client: \n", this.error())
            }
        })
    }

    ngOnInit() {
        this.initDocumentForm();
    }

    initDocumentForm() {
        this.documentForm = this.fb.group({
            docType: ['', Validators.required],
            documentFile: ['', Validators.required]
        });
    }

    selectTab(selectedTab: "BOOKINGS" | "DOCUMENTS") {
        this.selectedTab.set(selectedTab);
    }

    openAddDocumentModal(modal: any): void {
        // Reset the form before opening the modal
        this.resetForm();

        this.modalService.open(modal, {
            centered: true,
        });
    }

    closeModal(): void {
        if (!this.isAddingDocument()) {
            this.modalService.dismissAll();
            this.resetForm();
        }
    }

    resetForm(): void {
        this.showValidationErrors = false;  // Reset the flag when resetting form
        this.documentForm.patchValue({
            docType: '',
            expiryDate: '',
            documentFile: ''
        });
        this.selectedFile = null;
    }

    onFileChange(event: any): void {
        const file = event.target.files[0];
        if (file) {
            const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
            if (!validTypes.includes(file.type)) {
                this.toastr.error('Please select a valid image file (PNG, JPG, JPEG, or WEBP)');
                return;
            }
            this.selectedFile = file;
        }
    }

    compressImage(
        file: File,
        maxWidth: number,
        maxHeight: number,
        quality: number
    ): Promise<File> {
        return new Promise((resolve) => {
            const img = new Image();
            const reader = new FileReader();

            reader.onload = (event: any) => {
                img.src = event.target.result;
            };

            img.onload = () => {
                let width = img.width;
                let height = img.height;

                if (width > maxWidth || height > maxHeight) {
                    if (width > height) {
                        height = Math.floor((maxHeight / width) * height);
                        width = maxWidth;
                    } else {
                        width = Math.floor((maxWidth / height) * width);
                        height = maxHeight;
                    }
                }

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d')!;
                ctx.drawImage(img, 0, 0, width, height);

                canvas.toBlob(
                    (blob) => {
                        if (blob) {
                            resolve(new File([blob], file.name, { type: 'image/jpeg' }));
                        } else {
                            resolve(file);
                        }
                    },
                    'image/jpeg',
                    quality
                );
            };

            reader.readAsDataURL(file);
        });
    }

    async onSubmitDocument() {
        this.showValidationErrors = true;  // Set this flag when attempting to submit

        // Only check for docType and file
        if (!this.documentForm.get('docType')?.value || !this.selectedFile) {
            this.toastr.error('Please fill in all required fields');
            return;
        }

        this.isAddingDocument.set(true);

        try {
            let fileToUpload = this.selectedFile;

            if (this.selectedFile.type.startsWith('image/')) {
                fileToUpload = await this.compressImage(this.selectedFile, 1024, 1024, 0.7);
            }

            const formData = new FormData();
            formData.append('file', fileToUpload);

            const uploadResponse = await lastValueFrom(
                this.clientService.uploadClientDocument(formData)
            );

            const documentData = {
                id: this.clientId(),
                clientDocs: [{
                    url: uploadResponse.fileUrl,
                    name: this.documentForm.get('docType')?.value
                }]
            };

            await lastValueFrom(
                this.clientService.addClientDocument(documentData)
            );

            this.toastr.success('Document uploaded successfully');
            this.modalService.dismissAll();
            this.resetForm();
        } catch (error) {
            this.toastr.error('Failed to upload document');
            console.error('Upload error:', error);
        } finally {
            this.isAddingDocument.set(false);
        }
    }

    onDragOver(event: DragEvent) {
        event.preventDefault();
        event.stopPropagation();
        const element = event.target as HTMLElement;
        element.closest('.custom-file-upload')?.classList.add('drag-over');
    }

    onDrop(event: DragEvent) {
        event.preventDefault();
        event.stopPropagation();
        const element = event.target as HTMLElement;
        element.closest('.custom-file-upload')?.classList.remove('drag-over');

        const files = event.dataTransfer?.files;
        if (files && files.length > 0) {
            const file = files[0];
            const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
            if (validTypes.includes(file.type)) {
                this.selectedFile = file;
                this.documentForm.patchValue({
                    documentFile: file
                });
                const event = { target: { files: [file] } };
                this.onFileChange(event);
            } else {
                this.toastr.error('Please select a valid image file (PNG, JPG, JPEG, or WEBP)');
            }
        }
    }

    get isFormValid(): boolean {
        return this.documentForm.get('docType')?.value &&
            this.selectedFile !== null;
    }

    isDocumentUploaded(docType: string): boolean {
        return this.client()?.clientDocs?.some(doc => doc.name === docType) ?? false;
    }

    formatAddress(address: any): string | null {
        if (!address) return null;

        const addressParts = [
            address.firstLine,
            address.town,
            address.country
        ].filter(part => part); // Remove null/undefined/empty values

        return addressParts.length > 0 ? addressParts.join(', ') : null;
    }
}
