// import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { UsersService } from 'src/app/shared/services/users.service';
import { environment } from 'src/environments/environment';
declare var $: any;
@Component({
    selector: 'app-agencies',
    templateUrl: '../worklink/roles.component.html',
    styleUrls: ['../worklink/roles.component.css'],
    standalone: false
})
export class AdminRolesComponent implements OnInit {


  Agenciess: any;
  clients: any;
  showing = "admins";
  invoiceItems: any;
  appName= environment.appName;
  providerType = "AGENCY";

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
  currentModal: any;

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
    this.getRoles();
  }

  getName(name){
    if(name){
      name = name.replace("ROLE_ADMIN", "");
      return name.replace(/_/g, " ");
    }
    return '';
  }

  getRoles(){
    this.usersService.getAllRoles().subscribe(
      data => {
        var roles = [];
        data.forEach(e => {
          var arr =  e.name.split("_")
          if(arr[1]=="ADMIN"){
            roles.push(e);
          }
        });
        this.roles = roles;
      }
    );
  }


  createRole(){
    let form = {
      "name":"ROLE_ADMIN_"+this.newRoleName,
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
    this.currentModal = modal;
    this.permissionsList = [];
    this.modalService.open(modal);
  };

  openModal2(modal, r){
    this.viewRole(r);
    console.log(this.selectedRole);
    this.permissionsList = this.selectedRole.permissionsIds;
    this.modalService.open(modal);
  };

  viewRole(r){
    this.selectedRole = r;
    this.selectedRole.permissionsIds = [];
    r.permissions.forEach(e => {
       this.selectedRole.permissionsIds.push(e.id);
    });
  }

}
