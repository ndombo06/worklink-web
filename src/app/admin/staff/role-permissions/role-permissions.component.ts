import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-role-permissions',
  templateUrl: './role-permissions.component.html',
  styleUrls: ['./role-permissions.component.css']
})
export class RolesPermissionsComponent implements OnInit {
  selectedTab: any = 'worklink';
  workerId: any;

  constructor(
    private modalService: NgbModal,

  ) { }

  ngOnInit(): void {
  }

  selectTab(ref) {
    if(ref){
      this.selectedTab = ref;
    }
  }

  openModal(modal){
    // this.workerId = workerId;
    this.modalService.open(modal)
  };
  
}
