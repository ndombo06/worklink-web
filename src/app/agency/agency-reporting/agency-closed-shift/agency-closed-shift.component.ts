import { AgencyService } from './../../../shared/services/agency.service';
import { ClientService } from './../../../shared/services/client.service';
import { ToastrService } from 'ngx-toastr';
import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/shared/services/auth.service';
import { StorageService } from 'src/app/shared/services/storage.service';

@Component({
    selector: 'app-agency-closed-shift',
    templateUrl: './agency-closed-shift.component.html',
    styleUrls: ['./agency-closed-shift.component.css'],
    standalone: false
})
export class AgencyClosedShiftComponent implements OnInit {
  clients: any;
  userType: string;

  constructor(
    private toast : ToastrService,
    private clientService : ClientService,
    private agencyService : AgencyService,
    private authService: AuthService,
    private storageService: StorageService,

  ) {this.userType = authService.getUserType(); }

  ngOnInit(): void {
    
  }

  // getClients(){
  //   if(this.userType == 'agency'){
  //     this.agencyService.getPaginatedAgencyClients(this.page - 1, this.pageSize, this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
  //       data => {
  //         console.table(data.content);
  //         this.totalItems = data.totalElements;
  //         this.first = data.first;
  //         this.last = data.last;

  //         if(this.page * this.pageSize > data.totalElements){
  //           this.showin = data.totalElements;
  //         }
  //         else{
  //           this.showin = this.page * this.pageSize;
  //         }

  //         this.clients = data.content;
  //       },
  //       err => {
  //         
  //         if(err.status == 0){
  //           this.toast.error('Network Connection Failure');
  //         }
  //          else if(err.error?.message){
  //           this.toast.error(err.error.message);
  //         }else if(err.status == 500){
  //           this.toast.error('Internal Server Error')
  //         }
  //         else{
  //           this.toast.error('Request Failed: ' + err.status);
  //         }
  //       }
  //     );
  //   }
  //   else{
  //     this.clientService.getPaginatedClients(this.page - 1, this.pageSize).subscribe(
  //       data => {
  //         // console.table(data.content);
  //         this.totalItems = data.totalElements;
  //         this.first = data.first;
  //         this.last = data.last;

  //         if(this.page * this.pageSize > data.totalElements){
  //           this.showin = data.totalElements;
  //         }
  //         else{
  //           this.showin = this.page * this.pageSize;
  //         }

  //         this.clients = data.content;
  //       },
  //       err => {
  //         
  //         if(err.status == 0){
  //           this.toast.error('Network Connection Failure');
  //         }
  //          else if(err.error?.message){
  //           this.toast.error(err.error.message);
  //         }else if(err.status == 500){
  //           this.toast.error('Internal Server Error')
  //         }
  //         else{
  //           this.toast.error('Request Failed: ' + err.status);
  //         }
  //       }
  //     );
  //   }
  // }
}
