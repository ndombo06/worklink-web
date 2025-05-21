import { ActivatedRoute, Router } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { FileService } from 'src/app/shared/services/file.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { HttpResponse } from '@angular/common/http';
import * as fileSaver from 'file-saver';
import { environment } from 'src/environments/environment';
import { UsersService } from 'src/app/shared/services/users.service';

@Component({
    selector: 'app-client',
    templateUrl: '../worklink/roles.component.html',
    styleUrls: ['../worklink/roles.component.css'],
    standalone: false
})

export class ClientRolesComponent implements OnInit {


  Agenciess: any;
  clients: any;
  showing = "clients";
  invoiceItems: any;
  providerType = "AGENCY";
  appName= environment.appName;
  clientFilter: string = "";
  startFilter: string ;
  endFilter: string  ;
  refEdit: number ;
  newRoleName : string;

    isCarRental = environment.isCarRental;
  selectedClient: number;

  page = 1;
  pageSize = 25;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  paymentRefNo:any;

  loading2: boolean;
  agencyId:string;
  workerId: any;
  roles: any;
  permissionsList =[ ];
  selectedRole: any;

  constructor(
    private activateRoute: ActivatedRoute,
    private usersService: UsersService,
    private router: Router,
    private toast: ToastrService,
    private agencyService: AgencyService,
    private modalService: NgbModal,
    private storageService: StorageService
  ) { }

  ngOnInit(): void {
    this.getRoles()
  }

  getName(name){
    if(name){
      name = name.replace("ROLE_CLIENT", "");
      return name.replace(/_/g, " ");
    }
    return '';
  }

  getRoles(){
    this.usersService.getAllRoles().subscribe(
      data => {
        // console.table(data);
        var roles = [];
        data.forEach(e => {
          var arr =  e.name.split("_")
          if(arr[1]=="CLIENT"){
            roles.push(e);
          }
        });
        this.roles = roles;
      }
    );
  }


  createRole(){
    let form = {
      "name":"ROLE_CLIENT_"+this.newRoleName,
      "authoritiesId": this.permissionsList
    }

    this.usersService.createRole(form).subscribe(
      resp => {
        this.toast.success('New Role Created');
      }
    );
  }

  updateRole(){
    this.usersService.updateRole(this.selectedRole.id, this.permissionsList).subscribe(
      resp => {
        this.toast.success('Role updated');
      }
    );
  }

  checkRole(id){
    if(this.selectedRole?.permissionsIds.includes(id) || this.permissionsList.includes(id)){
     return true;
    }else{
      return false;
    }
  }



    updatePermissions(event:any,  compliment?: number){
      let id = parseInt(event.srcElement.defaultValue);
      if(event.target.checked==true){
        this.permissionsList.push(id);
        this.permissionsList.push(compliment);
      }else{
        this.permissionsList = this.permissionsList.filter(o => o !== id);
      }
      console.log(this.permissionsList);
    }



  openModal(modal){
    this.selectedRole = null;
    this.permissionsList = [];
    this.modalService.open(modal);
  };

  openModal2(modal, r){
    this.viewRole(r);
    this.permissionsList = this.selectedRole.permissionsIds;
    this.modalService.open(modal);
  };

  viewRole(r){
    this.selectedRole = r;
    this.selectedRole.permissionsIds = [];
    r.permissions.forEach(e => {
       this.selectedRole.permissionsIds.push(e.id);
    });
    console.log(this.selectedRole);
  }

}
