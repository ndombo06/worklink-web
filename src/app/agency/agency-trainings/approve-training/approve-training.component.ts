import { ClientService } from 'src/app/shared/services/client.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AssignmentCodeService } from '../../../shared/services/assignment-code.service';
import { AgencyService } from '../../../shared/services/agency.service';
import { ToastrService } from 'ngx-toastr';
import { TrainingService } from '../../../shared/services/training.service';
import { ActivatedRoute, Router } from '@angular/router';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { WorkerService } from 'src/app/shared/services/worker.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { Location } from '@angular/common';
import {Component, Input, OnInit, ViewEncapsulation} from '@angular/core';
// import {MatCalendarCellClassFunction} from '@angular/material/datepicker';
import { MatCalendarCellClassFunction, MatCalendarCellCssClasses } from '@angular/material/datepicker';
import { DatePipe } from '@angular/common';
import { AuthService } from 'src/app/shared/services/auth.service';
import { error } from 'console';
import { environment } from 'src/environments/environment';

declare var $: any;

@Component({
    selector: 'app-approve-training',
    templateUrl: './approve-training.component.html',
    styleUrls: ['./approve-training.component.css'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
export class ApproveTrainingComponent implements OnInit {

  @Input('trainingId') trainingId :number;

  addForm: UntypedFormGroup;
  booking: any;
  agencyId: any;
  sessionId: any;
  currency = environment.currency;

  constructor(
    private fb: UntypedFormBuilder,
    private trainingService: TrainingService,
    private activateRoute: ActivatedRoute,
    private toastrService: ToastrService,
    private modalService: NgbModal,
    private storageService: StorageService,
    private location: Location
  ) {
    this.agencyId = this.storageService.decrypt(localStorage.getItem('agentId'));
}

  ngOnInit(): void {
    this.activateRoute.params.subscribe((params) => {
      this.sessionId = params["id"]??this.trainingId;
      if(this.sessionId==null){
        this.toastrService.warning("No booking selected");
      }

      this.addForm = this.fb.group({
        agencyId: [this.storageService.decrypt(localStorage.getItem('agentId')), Validators.required],
        generateCertificate: [false],
        skippedTraining: [false],
        trainingExpiryDate: ['', Validators.required],
        score: [''],
        comment: [' '],
        passedTraining: ['', Validators.required],
        workerTrainingBookingId: [this.sessionId, Validators.required],

      });


      this.getTrainingBooking();
    });
  }


  getTrainingBooking(){
    this.trainingService.getTrainingBooking(this.sessionId).subscribe(
      data => {
       this.booking = data;
      }
    );
  }

  authorizeBooking(form){


    // form.patchValue({
    //   attendedTraining: !form.attendedTraining
    // })

    console.log(form.value);

    if(form.valid||this.addForm.value.skippedTraining==true){
      this.trainingService.authorizeBooking(form.value).subscribe(
        data => {
          this.toastrService.success("Booking authorised");
          // this.back();
          this.modalService.dismissAll();
        }
      );
    }else{
      this.toastrService.warning("Missing info");
    }
  }


  back(): void {
    this.location.back();
  }


}


