import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
 import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { AuthService } from 'src/app/shared/services/auth.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { TransportService } from 'src/app/shared/services/transport.service';
import { UsersService } from 'src/app/shared/services/users.service';
import { RejectPopupComponent } from './reject-popup/reject-popup.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
    selector: 'app-view-vehicle',
    templateUrl: './view-vehicle.component.html',
    standalone: false
})
export class ViewVehicleComponent implements OnInit {

selectedTab: String = "about";
logForm: UntypedFormGroup;
  transportId: any;
  job: any;
  userType: any;
comment: any;


constructor(
  private toast: ToastrService,
  private usersService: UsersService,
  private storageService: StorageService,
  private transportService: TransportService,
  private fb: UntypedFormBuilder,
  private router: Router,
  public dialog: MatDialog,
  private authService: AuthService,
  private activateRoute: ActivatedRoute,
  private modalService: NgbModal
) {
  this.activateRoute.params.subscribe((params) => {
    this.transportId = params["id"];
    this.logForm = this.fb.group({
      id: [this.transportId],
      name: [''],
      notes: [''],
      regno: [''],
      description: [''],
      stock: [''],
      status: [''],
      type: [''],
      agency: [''],
      doors: [''],
      seats: [''],
      model: [''],
      color: [''],
      carType: [''],
      engineNumber: [''],
      engineSize: [''],
      trackerId: [''],
      contactPerson: [''],
      contactPhone: [''],
      contactAddress: [''],
      depositAmt: [''],
      maxDailyMileage: [''],
      mileageRate: [''],
      hourlyRate: [''],
      vehicleRates: this.fb.array([
        this.fb.group({
          rate : ["", Validators.required],
          weekDay : ["MTF"],
          desc : ["Mon - Fri"],
       }),
        this.fb.group({
          rate : ["", Validators.required],
          weekDay : ["SUN"],
          desc : ["Sun"],
       }),
        this.fb.group({
          rate : ["", Validators.required],
          weekDay : ["SAT"],
          desc : ["Sat"],
       }),
      ]),

    });
    this.userType = authService.getUserType();
  });
}



  ngOnInit(): void {
    this.getJob();
  }

  openPopup(): void {
    this.dialog.open(RejectPopupComponent, {
      data: this.job
    });
  }

  getJob(){
    this.transportService.findVehicleById(this.transportId).subscribe(
      data => {
        this.job = data;
        this.logForm.patchValue(data);
      }
    );
  }

  approveVehicle(){
    this.transportService.approveVehicle(this.transportId).subscribe(
      data => {
        this.toast.success("Vehicle approved");
        this.ngOnInit();
      }
    );
  }


  openModal(modal){
    this.modalService.open(modal, {centered: true, size: 'md'});
  }

  selectTab(arg0: string) {
    this.selectedTab = arg0;
  }
  updateTab($event){
    this.selectedTab  = $event;
    this.getJob();

  }

}

