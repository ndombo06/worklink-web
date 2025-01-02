import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { UsersService } from 'src/app/shared/services/users.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { AgencyService } from 'src/app/shared/services/agency.service';
declare var $: any;

@Component({
    selector: 'app-users-list',
    templateUrl: './users-list.component.html',
    styleUrls: ['./users-list.component.css'],
    standalone: false
})

export class UsersListComponent implements OnInit {

  @Input('selectedJob') selectedJob : any;
  @Output() updated = new EventEmitter<boolean>();


  users: any[] = [];
  selectedUser: any;
  selected = false;

  roles = [];
  addForm: UntypedFormGroup;

  page = 1;
  pageSize = 20;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;
  selectedRole: any;
  agencyId: any;
  addFormEnabled: boolean;
  agency: any;

  constructor(
    private toast: ToastrService,
    private usersService: UsersService,
    private storageService: StorageService,
    private agencyService: AgencyService,
    private fb: UntypedFormBuilder,
    private router: Router,
    private modalService: NgbModal
  ) { }

  ngOnInit(): void {
    this.agencyId = this.storageService.decrypt(localStorage.getItem('agentId'));
    this.getAgencyAndRoles();
    this.getUsers();


  }


  getAgencyAndRoles(){
    this.agencyService.getAgencyById(this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
      data => {
        this.agency=data;
        this.getRoles();
      }
    );
  }

  formInit(modal){
    this.addForm = this.fb.group({
      agentId: [parseInt(this.agencyId)],
      firstName: [''],
      lastName: [''],
      email: [''],
      username: [''],
      roleId: [''],
      roleIds: [''],
      userType: [''],
    });

    this.addFormEnabled = true;

    this.openModal(modal);
  }


  viewUser(user,modal){
    // debugger;
    this.addForm = this.fb.group({
      agentId: [parseInt(this.agencyId)],
      firstName: [user.firstname],
      lastName: [user.lastname],
      id: [user.id],
      email: [user.email],
      username: [user.firstname],
      roleId: [user.roles[0].id],
      roleIds: [''],
      userType: [''],
    });

    this.addFormEnabled = false;
    this.selectedUser = user;
    this.toggle();

    this.openModal(modal);
  }

refreshPage(changes): void {
    this.updated.emit(true); // Emit update event
    this.ngOnInit(); // Re-fetch users or update the list
  }
  /* updateUser() {
    if (this.addForm.valid) {
      const updatedUserData = this.addForm.value;

      this.usersService.updateUser(updatedUserData).subscribe(
        data => {
          this.toast.success('User details updated successfully.');
          this.modalService.dismissAll(); // Close the modal
          this.getUsers(); // Refresh the user list if needed
        },
        (error) => {
          this.toast.error('Failed to update user details.');
          console.error('Update Error:', error);
        }
      );
    } else {
      console.log(this.addForm.value)
      this.toast.warning('Please fill out the form correctly.');
    }
  } */

    updateUser() {
      if (this.addForm.valid) {
        console.log('Form Validity:', this.addForm.valid);
        console.log('Form Errors:', this.addForm.errors);

        const updatedUserData = this.addForm.value;
        this.usersService.updateUser(updatedUserData).subscribe(
          () => {
            this.toast.success('User details updated successfully.');
            this.modalService.dismissAll(); // Close the modal
            this.getUsers(); // Refresh the user list
            this.updated.emit(true); // Emit update event
          },
          error => {
            this.toast.error('Failed to update user details.');
            console.error('Update Error:', error);
          }
        );
      } else {
        this.toast.warning('Please fill out the form correctly.');
      }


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
    this.usersService.getPaginatedAgencyUsers(0, 100, this.agencyId).subscribe(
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

        this.users = data.content || [];
      }

    );
  }

  getRoles(){
    this.usersService.getAllRoles().subscribe(
      data => {
        var roles = [];
        data.forEach(e => {
          var arr =  e.name.split("_")


          if(this.agency.agencyType=='DEFAULT'){
            if(arr[1]=="AGENCY"){
              roles.push(e);
            }
          }else if(this.agency.agencyType=='TRAINER'){
            if(arr[1]=="TRAINER"){
              roles.push(e);
            }
          }else if(this.agency.agencyType=='TRANSPORTER'){
            if(arr[1]=="TRANSPORTER"){
              roles.push(e);
            }
          }


        });
        this.roles = roles;
      }
    );
  }

  detailsPage(ref){

    if(ref){
      // console.log(ref);
      this.router.navigate([`/agency/staff/users/info/{{l.id}}`]);
      // this.router.navigate([`/admin/staff/roles&permission/infor/${ref}`]);
    }
  }

  newUser(form: UntypedFormGroup){

    form.patchValue({
      agentId: parseInt(this.agencyId),
      username: form.value.email,
      userType: "AGENCY",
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
    else { this.usersService.updateUser(form.value).subscribe(
      data => {
      this.toast.success(" User Updated successfully");
      this.updated.emit(true);
        this.addForm.reset();

      }
    );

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
if(this.selectedRole!=null){
   this.selectedRole.permissionsIds = [];
    this.selectedRole.permissions.forEach(e => {
       this.selectedRole.permissionsIds.push(e.id);
    });}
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
