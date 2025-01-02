import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from 'src/app/shared/services/auth.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TrainingService } from './../../../../shared/services/training.service';
import { Component, Input, OnInit } from '@angular/core';

@Component({
    selector: 'app-authorized-trainings',
    templateUrl: './authorized-trainings.component.html',
    styleUrls: ['./authorized-trainings.component.css'],
    standalone: false
})
export class AuthorizedTrainingsComponent implements OnInit {


  constructor(
  ) {
   }

  ngOnInit(): void {

  }


}
