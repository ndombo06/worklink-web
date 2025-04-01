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

@Component({
    selector: 'app-client-details',
    templateUrl: './client-details.component.html',
    styleUrls: ['./client-details.component.css'],
    standalone: true,
    imports: [CommonModule, BookingsTabComponent, DocumentsTabComponent, ReactiveFormsModule, RouterModule]
})
export class ClientDetailsComponent implements OnInit {
    clientService = inject(ClientService)
    private route = inject(ActivatedRoute);
    private modalService = inject(NgbModal);
    private fb = inject(FormBuilder);

    clientId = toSignal(this.route.params.pipe(map(params => params['id'])), { requireSync: true });
    selectedTab = signal<'BOOKINGS' | 'DOCUMENTS'>('BOOKINGS');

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
            expiryDate: ['', Validators.required],
            documentFile: ['']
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
            backdrop: 'static',
            keyboard: false
        });
    }

    closeModal(): void {
        this.modalService.dismissAll();
        this.resetForm();
    }

    resetForm(): void {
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
            this.selectedFile = file;
            // We don't need to patch the form value anymore since we're using selectedFile
        }
    }

    onSubmitDocument() {
        if (this.documentForm.valid && this.selectedFile) {
            const formData = new FormData();
            formData.append('file', this.selectedFile);
            formData.append('docType', this.documentForm.get('docType')?.value);
            formData.append('expiryDate', this.documentForm.get('expiryDate')?.value);

            // Add your API call here to upload the document
            console.log('Uploading document:', formData);

            // Close modal after successful upload
            this.modalService.dismissAll();
            this.documentForm.reset();
            this.selectedFile = null;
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
            if (file.type.match(/^(image\/|application\/pdf)/)) {
                this.selectedFile = file;
                this.documentForm.patchValue({
                    documentFile: file
                });
                const event = { target: { files: [file] } };
                this.onFileChange(event);
            }
        }
    }

    get isFormValid(): boolean {
        return this.documentForm.get('docType')?.value &&
            this.documentForm.get('expiryDate')?.value &&
            this.selectedFile !== null;
    }
}
