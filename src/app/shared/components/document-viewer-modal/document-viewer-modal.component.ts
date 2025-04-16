import { Component, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
    selector: 'app-document-viewer-modal',
    template: `
        <div class="modal-header bg-main text-white">
            <h5 class="modal-title text-center w-100">Viewing {{ title }}</h5>
            <span type="button" class="close text-white shadow-none" (click)="activeModal.dismiss()">
                <span aria-hidden="true">&times;</span>
            </span>
        </div>
        <div class="modal-body p-0">
            <div class="document-viewer">
                <img [src]="documentUrl" alt="Document preview" class="img-fluid">
            </div>
        </div>
    `,
    styles: [`
        :host {
            display: block;
            max-width: 600px;
            margin: 0 auto;
        }

        .modal-header {
            padding: 1rem;
        }

        .close {
            cursor: pointer;
            padding: 0.5rem;
        }

        .document-viewer {
            width: 100%;
            max-height: 70vh;
            overflow: auto;
            display: flex;
            justify-content: center;
            align-items: center;
            background: #f8f9fa;
            padding: 1rem;
        }

        .document-viewer img {
            max-width: 100%;
            height: auto;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
    `]
})
export class DocumentViewerModalComponent {
    @Input() documentUrl!: string;
    @Input() title: string = 'Document';

    constructor(public activeModal: NgbActiveModal) { }
}
