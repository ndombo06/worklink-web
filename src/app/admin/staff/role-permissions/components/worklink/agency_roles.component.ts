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
    selector: 'app-worklink',
    templateUrl: './roles.component.html',
    styleUrls: ['./roles.component.css'],
    standalone: false
})

export class AgencyRolesComponent implements OnInit {


  Agenciess: any;
  clients: any;
  showing = "agencies";
  providerType = "AGENCY";
  invoiceItems: any;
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




    if(this.providerType=='AGENCY'){
      name = name.replace("ROLE_AGENCY", "");
      return name.replace(/_/g, " ");
    }else if(this.providerType=='TRAINER'){
      name = name.replace("ROLE_TRAINER", "");
      return name.replace(/_/g, " ");
    }else if(this.providerType=='TRANSPORTER'){
      name = name.replace("ROLE_TRANSPORTER", "");
      return name.replace(/_/g, " ");
    }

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

          if(this.providerType=='AGENCY'){
            if(arr[1]=="AGENCY"){
              roles.push(e);
            }
          }else if(this.providerType=='TRAINER'){
            if(arr[1]=="TRAINER"){
              roles.push(e);
            }
          }else if(this.providerType=='TRANSPORTER'){
            if(arr[1]=="TRANSPORTER"){
              roles.push(e);
            }
          }

        });
        this.roles = roles;
      }
    );
  }


  createRole(){

    let form;

    if(this.providerType=='AGENCY'){
       form = {
        "name":"ROLE_AGENCY_"+this.newRoleName,
        "authoritiesId": this.permissionsList
      }
    }else if(this.providerType=='TRAINER'){
       form = {
        "name":"ROLE_TRAINER_"+this.newRoleName,
        "authoritiesId": this.permissionsList
      }
    }else if(this.providerType=='TRANSPORTER'){
       form = {
        "name":"ROLE_TRANSPORTER_"+this.newRoleName,
        "authoritiesId": this.permissionsList
      }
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
