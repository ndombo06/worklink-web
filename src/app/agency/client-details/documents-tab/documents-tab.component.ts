import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';

interface Document {
    id: number;
    description: string;
    createdOn: string;
    expiresOn: string;
    url: string; // Add this for document preview
}

@Component({
    selector: 'app-documents-tab',
    templateUrl: './documents-tab.component.html',
    styleUrls: ['./documents-tab.component.css'],
    standalone: true,
    imports: [CommonModule]
})
export class DocumentsTabComponent {
    private modalService = inject(NgbModal);
    private toastr = inject(ToastrService);

    documents: Document[] = [
        {
            id: 1,
            description: 'Registration book',
            createdOn: '2024-03-15',
            expiresOn: '2024-03-15',
            url: 'https://www.corpnet.com/wp-content/uploads/2022/01/Legal-Document.jpg'
        },
        {
            id: 2,
            description: 'Radio Licence',
            createdOn: '2024-03-15',
            expiresOn: '2024-03-15',
            url: 'https://www.corpnet.com/wp-content/uploads/2022/01/Legal-Document.jpg'
        },
        {
            id: 3,
            description: 'Insurance',
            createdOn: '2024-03-15',
            expiresOn: '2024-03-15',
            url: 'https://www.corpnet.com/wp-content/uploads/2022/01/Legal-Document.jpg'
        },
    ];

    selectedDocument: Document | null = null;

    viewDocument(document: Document, modal: any) {
        this.selectedDocument = document;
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
        formData.append('documentId', this.selectedDocument?.id.toString() || '');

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
}
