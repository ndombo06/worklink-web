import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-client-details',
    imports: [],
    templateUrl: './client-details.component.html',
    styleUrl: './client-details.component.css'
})
export class ClientDetailsComponent implements OnInit {
    clientId: string;

    constructor(private route: ActivatedRoute) { }

    ngOnInit() {
        this.route.params.subscribe(params => {
            this.clientId = params['id'];
        });
    }
}
