import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Document {
    id: number
    description: string
    createdOn: string
    expiresOn: string
}

@Component({
    selector: 'app-documents-tab',
    templateUrl: './documents-tab.component.html',
    standalone: true,
    imports: [CommonModule]
})
export class DocumentsTabComponent {
    documents: Document[] = [
        {
            id: 1,
            description: 'Registration book',
            createdOn: '2024-03-15',
            expiresOn: '2024-03-15'
        },
        {
            id: 2,
            description: 'Radio Licence',
            createdOn: '2024-03-15',
            expiresOn: '2024-03-15'
        },
        {
            id: 3,
            description: 'Insurance',
            createdOn: '2024-03-15',
            expiresOn: '2024-03-15'
        },
    ]
}
