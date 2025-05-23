import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from 'src/app/shared/services/auth.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Component, Input, OnInit } from '@angular/core';
import { StorageService } from 'src/app/shared/services/storage.service';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-permissions-table',
    templateUrl: './permissions-table.component.html',
    styleUrls: ['./permissions-table.component.css'],
    standalone: false
})
export class PermissionsTable implements OnInit {
  @Input('role') selectedRole:any;

  Agenciess: any;
  clients: any;
  invoiceItems: any;
    isCarRental = environment.isCarRental;
  clientFilter: string = "";
  startFilter: string ;
  endFilter: string  ;
  refEdit: number ;
  newRoleName : string;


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
  appName= environment.appName;

  constructor(
    private router: Router,
    private toast: ToastrService,
    private storageService: StorageService
  ) { }

  ngOnInit(): void {
    console.log(this.selectedRole);
  }

  getName(name){
    if(name){
      name = name.replace("ROLE_ADMIN", "");
      name = name.replace("ROLE_CLIENT", "");
      name = name.replace("ROLE_AGENCY", "");
      name = name.replace("ROLE_TRANSPORTER", "");
      name = name.replace("ROLE_TRAINER", "");
      return name.replace(/_/g, " ");
    }
    return '';
  }




checkRole(id){
  if(this.selectedRole.permissionsIds?.includes(id)){
   return true;
  }else{
    return false;
  }
}







}
