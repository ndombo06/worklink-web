import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Component, OnInit } from '@angular/core';

@Component({
    selector: 'app-agency-permissions',
    templateUrl: './agency-permissions.component.html',
    styleUrls: ['./agency-permissions.component.css'],
    standalone: false
})
export class AgencyPermissionsComponent implements OnInit {

  constructor(
    private modalService: NgbModal
  ) { }

  ngOnInit(): void {
  }

  openModal(modal){
    this.modalService.open(modal, {centered: true, size: 'lg'});
  }

}
