import { UsersService } from './../../shared/services/users.service';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment';
declare var $: any;
@Component({
    selector: 'app-reset-password',
    templateUrl: './reset-password.component.html',
    styleUrls: ['./reset-password.component.css'],
    standalone: false
})
export class ResetPasswordComponent implements OnInit {
  companyName = environment.appName;

  constructor(
    private router: Router,
    private toast: ToastrService,
    private userService: UsersService
  ) { }

  ngOnInit(): void {
  }

  sendEmail(){
    if(!$('#myEmail').val()){
      this.toast.warning('Enter Recovery Email');
      return false;
    }

    this.userService.resetPassword($('#myEmail').val()).subscribe(
      resp => {
        if(resp.message){
          this.toast.success(resp.message)
        }
        else{
          this.toast.success('Email sent.')
        }

        this.router.navigate(['/login']);
      },
      error => {
        this.toast.success("Email sent if user exists")
      }
    );

  }

  loginPage(){
    this.router.navigate(['/login']);
  }

}
