import { Component, inject, input, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'app-documents-tab',
    templateUrl: './documents-tab.component.html',
    styleUrls: ['./documents-tab.component.css'],
    imports: [CommonModule, DatePipe]
})
export class DocumentsTabComponent {
    private modalService = inject(NgbModal);
    private toastr = inject(ToastrService);

    documents = input<any>()
    selectedDocument = signal<any>(null)

    viewDocument(document: Document, modal: any) {
        this.selectedDocument.set(document);
        this.modalService.open(modal, {
            centered: true,
            size: 'lg'
        });
    }

    onFileSelected(event: any) {
        const file = event.target.files[0];
        if (!file) return;

        // Create FormData
        const formData = new FormData();
        formData.append('file', file);
        formData.append('documentId', this.selectedDocument()?.id.toString() || '');

        // TODO: Replace with your actual upload service
        // this.documentService.uploadDocument(formData).subscribe({
        //     next: (response) => {
        //         this.toastr.success('Document uploaded successfully');
        //         this.modalService.dismissAll();
        //         // Refresh documents list
        //     },
        //     error: (error) => {
        //         this.toastr.error('Failed to upload document');
        //     }
        // });
    }

    documentNameToDescription(name: "ID" | "DRIVER" | "PASSPORT" | "PROOF_RESIDENCE") {
        const names = {
            "ID": "ID",
            "DRIVER": "Driver's License",
            "PASSPORT": "Passport",
            "PROOF_RESIDENCE": "Proof of Residence"
        }

        return names[name]
    }
}
