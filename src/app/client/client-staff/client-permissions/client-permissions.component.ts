import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-client-permissions',
    templateUrl: './client-permissions.component.html',
    styleUrls: ['./client-permissions.component.css'],
    standalone: false
})
export class ClientPermissionsComponent implements OnInit {
      isCarRental = environment.isCarRental;

  constructor(
    private modalService: NgbModal
  ) { }

  ngOnInit(): void {
  }

  openModal(modal){
    this.modalService.open(modal, {centered: true, size: 'lg'});
  }

}
