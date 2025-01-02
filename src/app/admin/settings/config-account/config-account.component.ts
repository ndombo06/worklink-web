import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/shared/services/auth.service';

@Component({
    selector: 'app-config-account',
    templateUrl: './config-account.component.html',
    styleUrls: ['./config-account.component.css'],
    standalone: false
})
export class ConfigAccountComponent implements OnInit {
  workerId: any;
  modalService: any;
  edit = false;
  edit2 = false;
  

  constructor( private authService: AuthService,) { }

  ngOnInit(): void {
  }
  openModal(modal, workerId?){
    this.workerId = workerId;
    this.modalService.open(modal)
  };
  toggleEdit(){
    this.edit = !this.edit;
  }
  public userType: string;

 

}
