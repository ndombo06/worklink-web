import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { UsersService } from 'src/app/shared/services/users.service';
import { StorageService } from 'src/app/shared/services/storage.service';
declare var $: any;

@Component({
    selector: 'app-client-users',
    templateUrl: './client-users.component.html',
    styleUrls: ['./client-users.component.css'],
    standalone: false
})

export class ClientUsersComponent implements OnInit {
  selected = false;
  users: any;
  roles: any;
  addForm: UntypedFormGroup;

  page = 1;
  pageSize = 20;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;
  selectedRole: any;
  clientId: any;
  addFormEnabled: boolean;

  constructor(
    private toast: ToastrService,
    private usersService: UsersService,
    private storageService: StorageService,
    private fb: UntypedFormBuilder,
    private router: Router,
    private modalService: NgbModal
  ) { }

  ngOnInit(): void {
    this.clientId = this.storageService.decrypt(localStorage.getItem('clientId'));
    this.getUsers();
    this.getRoles();

  }

  formInit(modal){
    this.addForm = this.fb.group({
      clientId: [parseInt(this.clientId), Validators.required],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', Validators.required],
      username: ['', Validators.required],
      roleId: ['', Validators.required],
      roleIds: ['', Validators.required],
      userType: ['', Validators.required],
    });

    this.addFormEnabled = true;

    this.openModal(modal);
  }



  viewUser(modal, user){
    this.addForm = this.fb.group({
      clientId: [parseInt(this.clientId), Validators.required],
      firstName: [user.firstname, Validators.required],
      lastName: [user.lastname, Validators.required],
      email: [user.email, Validators.required],
      username: [user.firstname, Validators.required],
      roleId: [user.roles[0].id, Validators.required],
      roleIds: ['', Validators.required],
      userType: ['', Validators.required],
    });

    this.addFormEnabled = false;
    this.toggle();

    this.openModal(modal);
  }



  handlePageChange(event) {

    if(event == 'next'){
      this.page += 1;
    }
    else if(event == 'prev' && this.page != 1){
      this.page -= 1;
    }

    this.getUsers();
  }


  getUsers(){
    this.usersService.getPaginatedClientUsers(0, 100, this.clientId).subscribe(
      data => {
        // console.table(data.content);

        this.totalItems = data.totalElements;
        this.first = data.first;
        this.last = data.last;

        if(this.page * this.pageSize > data.totalElements){
          this.showin = data.totalElements;
        }
        else{
          this.showin = this.page * this.pageSize;
        }

        this.users = data.content;
      }
    );
  }

  getRoles(){
    this.usersService.getAllRoles().subscribe(
      data => {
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

  detailsPage(ref){

    if(ref){
      // console.log(ref);
      this.router.navigate([`/client/staff/users/${ref}`]);
      // this.router.navigate([`/admin/staff/roles&permission/infor/${ref}`]);
    }
  }

  newUser(form: UntypedFormGroup){

    form.patchValue({
      clientId: parseInt(this.clientId),
      username: form.value.email,
      userType: "CLIENT",
      roleIds:[form.value.roleId]
    });
    console.table(form.value);

    if(form.valid){
      this.usersService.createUser(form.value).subscribe(
        resp => {
          // console.table(resp);
          this.modalService.dismissAll();
          this.getUsers();
          this.toast.success('User Added Successfully');
        }
      );
    }
    else{
      this.toast.warning('Missing Required Info.');
    }
  }

  openModal(modal){
    this.modalService.open(modal, {centered: true, size: 'lg'});
  }

  validateEmail(email) {
    const re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(email);
  }

  checkEmail(ele){
    // console.log(ele);

    var typed = ele.target.value;

    if(this.validateEmail(typed)){
      $(ele.target).removeClass('is-invalid');
      $(ele.target).addClass('is-valid');
    }
    else{
      $(ele.target).removeClass('is-valid');
      $(ele.target).addClass('is-invalid');
    }
  }

  getName(name){
    if(name){
      name = name.replace("ROLE_ADMIN", "");
      name = name.replace("ROLE_CLIENT", "");
      name = name.replace("ROLE_AGENCY", "");
      name = name.replace("ROLE_TRANSPORTER", "");
      name = name.replace("ROLE_TRAINER", "");
      name = name.replace("ROLE_", "");
      return name.replace(/_/g, " ");
    }

    return '';
  }

  toggle(){
    if(this.addForm.value.roleId){
        console.log(" Selected changes");
        this.selected = true;
        let role = this.roles.filter(o => o.id== this.addForm.value.roleId);
        console.log(this.roles);
        console.log(role[0]);
        this.selectedRole = role[0];
        this.format();
    }
  }

  format(){
    this.selectedRole.permissionsIds = [];
    this.selectedRole.permissions.forEach(e => {
       this.selectedRole.permissionsIds.push(e.id);
    });
    console.log(this.selectedRole);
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
      }
    );

  }

}
