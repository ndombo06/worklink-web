import { ToastrService } from 'ngx-toastr';
import { UsersService } from './../../../shared/services/users.service';
import { ActivatedRoute } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-user-details',
    templateUrl: './user-details.component.html',
    styleUrls: ['./user-details.component.css'],
    standalone: false
})
export class UserDetailsComponent implements OnInit {

  userId: number;
  user: any;
  worker: any;
  selectedRole: any;
  permissionsList: any;
appName= environment.appName;
    isCarRental = environment.isCarRental;
  constructor(
    private activateRoute: ActivatedRoute,
    private usersService: UsersService,
    private toast: ToastrService
  ) { }

  ngOnInit(): void {
    this.activateRoute.params.subscribe((params) => {
      this.userId = params["id"];
      this.getUser();
    });
  }

  getUser(){
    this.usersService.getUserById(this.userId).subscribe(
      data => {
        // console.table(data);
        this.user = data;
      }
    );
  }

  getName(name){
    if(name){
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

}
