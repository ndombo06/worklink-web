import { UsersService } from './../../../shared/services/users.service';
import { UntypedFormGroup, UntypedFormBuilder } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { ClientService } from 'src/app/shared/services/client.service';

@Component({
    selector: 'app-client-users',
    templateUrl: './client-users.component.html',
    styleUrls: ['./client-users.component.css'],
    standalone: false
})
export class ClientUsersComponent implements OnInit {

  clients: any;
  clientId: number;
  userList: any;

  constructor(
    private toast: ToastrService,
    private fb: UntypedFormBuilder,
    private usersService: UsersService,
    private clientService: ClientService
  ) { }

  ngOnInit(): void {
    this.getAllClients();
  }

  getAllClients(){
    this.clientService.getPaginatedClients(0, 100).subscribe(
      data => {
        // console.table(data.content);

        this.clients = data.content;
      },
      err => {
        



      }
    );
  }

  activateUser(ref, role, enable){

    let formData: UntypedFormGroup = this.fb.group({
      userId : ref,
      roleName: role,
      enabled: enable
    });

    this.usersService.enableUser(formData.value).subscribe(
      resp => {
        // console.log(resp);
        this.toast.success('User Status Changed.')
        this.getUsers();
      },
      err => {
        



      }
    );

  }

  getUsers(){
    this.userList = null;
    this.usersService.getPaginatedClientUsers(0, 100, this.clientId).subscribe(
      data => {
        // console.table(data.content);

        this.userList = data.content;
      },
      err => {
        



      }
    );
  }

  selectedClient(ele){
    let ref = ele.target.value;

    if(ref){
      this.clientId = ref;
      this.getUsers();
    }
  }

  getName(name){
    if(name){
      return name.replace(/_/g, " ");
    }

    return '';
  }

}
