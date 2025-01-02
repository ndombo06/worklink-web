import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { AuthService } from 'src/app/shared/services/auth.service';
import { FormsService } from 'src/app/shared/services/forms.service';
import { ServicesService } from 'src/app/shared/services/services.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { WorkerService } from 'src/app/shared/services/worker.service';

@Component({
    selector: 'app-payroll-details',
    templateUrl: './payroll-details.component.html',
    styleUrls: ['./payroll-details.component.css'],
    standalone: false
})
export class PayrollDetailsComponent implements OnInit {
  public userType: string;
  workerId: number;
  agencyId: number;
  worker: any;
  workerInfo: any;
  workerProperty: any;
  jobCounts: any;
  trainings:any;
  trainingAll:any;
  jobs: any;
  forms: any;
  fitToWork:any;
  complianceInformation:any;
  notes:any;
  editInfoForm: UntypedFormGroup;
  agencyReviewForm: UntypedFormGroup;
  addTrainingForm: UntypedFormGroup;
  addComplianceForm: UntypedFormGroup;
  updateTrainingForm: UntypedFormGroup;
  updateComplianceForm: UntypedFormGroup;
  complianceInformationForm: UntypedFormGroup;
  addNoteForm: UntypedFormGroup;
  addJobForm: UntypedFormGroup;
  edit = false;
  edit2 = false;
  editCompliance = false;
  assignmentCodes = [{id:1,name:'001 Cleaner'},{id:2,name:'002 Driver'},{id:1,name:'003 Nurse'}];
  paymentMethods = [{id:1,name:'Paye'},{id:2,name:'Umbrella'},{id:1,name:'Pvt. Ltd'}];
  services = [];
  activeTraining: any;
  complianceAll: any;
  compliances: any;
  docLink: string;
  related: boolean;
  restriction: boolean;
  dbs: boolean;
  application: any;

  applicationDetails: any;
  bankingDetails: any;
  hmrcDetails: any;
  occupationalDetails: any;


  constructor(
    private activateRoute: ActivatedRoute,
    private workerService: WorkerService,
    private servicesService: ServicesService,
    private agencyService: AgencyService,
    private authService: AuthService,
    private toast: ToastrService,
    private modalService: NgbModal,
    private fb: UntypedFormBuilder,
    private formsService: FormsService,
    private storageService: StorageService
  ){
    this.userType = authService.getUserType();
    if(localStorage.getItem('agentId') != null){
      this.complianceInformationForm = this.fb.group({
        workerId: ['', Validators.required],
        agencyId: [this.storageService.decrypt(localStorage.getItem('agentId')), Validators.required]
      });
    }

    this.agencyReviewForm = this.fb.group({
      agencyId: [this.agencyId,],
      workerId: [this.workerId,],
      eligible:[],
      proof:[],
      visa:[],
      visaExpiry:[],
      paperwork:[],
      approver:[],
      position:[],
      comment:[],
      signed:[],
      signDate:[],
    });




   }

  ngOnInit(): void {
    this.agencyId = this.storageService.decrypt(localStorage.getItem('agentId'));

    this.activateRoute.params.subscribe((params) => {
      this.workerId = params["id"]
    });

    if(!this.agencyId){
      this.activateRoute.params.subscribe((params) => {
        this.agencyId = params["agencyId"];
      });

    }

    this.editInfoForm = this.fb.group({
      id:[this.workerId, Validators.required],
      workerId: [this.workerId, Validators.required],
      agencyId: [this.storageService.decrypt(localStorage.getItem('agentId')), Validators.required],
      paymentMethod: [this.complianceInformation?.paymentMethod??"", Validators.required],
      employmentStartDate: [this.complianceInformation?.employmentStartDate, Validators.required],
      contractEndDate: [this.complianceInformation?.contractEndDate],
      paycycle: [this.complianceInformation?.paycycle, Validators.required],
      weekHrs: [this.complianceInformation?.weekHrs, Validators.required],
      rtiId: [this.complianceInformation?.rtiId, Validators.required],
      startBasis: [this.complianceInformation?.startBasis, Validators.required],
    });


    this.getWorker();

    this.getBank();

    this.getWorkComplianceInformation();


  }



  getWorker(){
    this.workerService.getWorkerById(this.workerId).subscribe(
      data => {
        this.worker = data;
      }
    );
  }




  updateWorkerInfo(form: UntypedFormGroup){
    if(form.valid){
      console.log(form.value);
      this.workerService.updateWorkerInfo(form.value).subscribe(
        resp => {
          console.log("Worker details updated")
        }
      );
    }
    else{
      this.toast.warning('Missing Required Info.');
    }
  }

  getWorkComplianceInformation(){
    if(  true  )
    {
      this.workerService.getWorkComplianceInformation(this.workerId,this.agencyId).subscribe(
        data => {
          this.complianceInformation = data;
          console.log(data);

          this.editInfoForm = this.fb.group({
            agencyId: [this.agencyId,],
            workerId: [this.workerId,],
            id: [this.workerId,],
            paymentMethod: [data.paymentMethod],
            employmentStartDate: [data.employmentStartDate],
            contractEndDate: [data.contractEndDate],
            paycycle: [data.paycycle],
            weekHrs: [data.weekHrs],
            rtiId: [data.rtiId],
            startBasis: [data.startBasis],
          });
          console.log(this.complianceInformation)
        }
      );
    }
  }

  updateAgencyWorkerInfo(form: UntypedFormGroup){
    console.log(form.value)
    if(form.valid){
      console.log(form.value);
      this.agencyService.updateAgencyWorkerProperties(form.value).subscribe(
        resp => {
          this.updateWorkerInfo(form)
          this.getWorkComplianceInformation();
          this.getWorker();
          this.toast.success('Worker Info Updated Successfully');
        }
      );
    }
    else{
      this.toast.warning('Missing Required Info.');
    }
  }

  updateAgencyWorkerInfoReview(form: UntypedFormGroup){
    if(form.valid){
      console.log(form.value);
      this.agencyService.updateAgencyWorkerProperties(form.value).subscribe(
        resp => {
          this.getWorkComplianceInformation();
          this.toast.success('Worker Info Updated Successfully');
        }
      );
    }
    else{
      this.toast.warning('Missing Required Info.');
    }
  }

  openModal(modal){
    this.modalService.open(modal, {centered: true});
  };

  closeModals(){
    this.modalService.dismissAll();
  };

  getBank(){
    this.workerService.getWorkerBank(this.workerId).subscribe(
      data => { this.bankingDetails = data; } );
  }

  formatDate(date){
    const myArray = date.split("/");
    if(myArray.length>=2){
      let formateddate =myArray[2] + "-" +myArray[1] +"-"+myArray[0] ;
      return formateddate;
    }else{
      return date;
    }
  }



}

