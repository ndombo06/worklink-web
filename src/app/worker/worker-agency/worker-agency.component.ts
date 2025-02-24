import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from 'src/app/shared/services/auth.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { StorageService } from 'src/app/shared/services/storage.service';
import { WorkerService } from 'src/app/shared/services/worker.service';
import { ServicesService } from 'src/app/shared/services/services.service';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { environment } from 'src/environments/environment';
import { FormsService } from 'src/app/shared/services/forms.service';

@Component({
    selector: 'app-worker-agency',
    templateUrl: './worker-agency.component.html',
    styleUrls: ['./worker-agency.component.css'],
    standalone: false
})

export class WorkerAgencyComponent implements OnInit {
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
  occupationalDetails: any;
  hmrcDetails: any;
  bankingDetails: any;
  application: any;

  //trainingOptions = [{id:1,name:'Training 1'},{id:2,name:'Training 2'},{id:1,name:'Training 3'}];

  constructor(
    private formsService: FormsService,
    private activateRoute: ActivatedRoute,
    private workerService: WorkerService,
    private servicesService: ServicesService,
    private agencyService: AgencyService,
    private authService: AuthService,
    private toast: ToastrService,
    private modalService: NgbModal,
    private fb: UntypedFormBuilder,
    private storageService: StorageService
  ){
    this.userType = authService.getUserType();
    if(localStorage.getItem('agentId') != null){
      this.complianceInformationForm = this.fb.group({
        workerId: ['', Validators.required],
        agencyId: [this.storageService.decrypt(localStorage.getItem('agentId')), Validators.required]
      });
    }

    this.addTrainingForm = this.fb.group({
      agencyId: [this.agencyId,],
      workerId: [this.workerId,],
      name: ['',],
      code: ['',],
      // description: ['',],
      serviceId: ['', ],
      trainingId: ['', ],
      trainingDate: ['', Validators.required],
      trainingExpiry: ['', Validators.required],
    });

    this.addComplianceForm = this.fb.group({
      agencyId: [this.agencyId,],
      workerId: [this.workerId,],
      name: ['',],
      code: ['',],
      // description: ['',],
      serviceId: ['', ],
      complianceId: ['', ],
      complianceDate: ['', Validators.required],
      complianceExpiry: ['', Validators.required],
    });

    this.updateTrainingForm = this.fb.group({
      id: [Validators.required ],
      comment: [''],
      status: [Validators.required],
    });

    this.updateComplianceForm = this.fb.group({
      id: [Validators.required ],
      comment: [''],
      status: [Validators.required],
    });

    this.addNoteForm = this.fb.group({
    });
    this.addJobForm = this.fb.group({
      assignmentCodeId: ['', Validators.required],
      paymentMethodId: ['', Validators.required]
    });



   }

  ngOnInit(): void {
    this.activateRoute.params.subscribe((params) => {
      this.agencyId = params["id"]
    });
    this.workerId = this.storageService.decrypt(localStorage.getItem('workerId'));
    this.docLink = environment.API_url+environment.coreService+"/tina/worklink/worker/"+this.workerId+"/";

    // console.log(this.agencyId)
    this.getWorker();
    this.getAllServices();
    // this.getWorkerInfo();
    // this.getWorkerJobCount();
    // this.getWorkerJobs();
    this.getWorkerTrainings();
    this.getWorkerCompliances();
    this.getWorkComplianceInformation();
    // this.getWorkerNotes();
    this.getAllTrainings();
    this.getAllCompliances();



    this.getBank();
    this.getHmrc();
    this.getOccupational();
    this.getApplication();


    this.editInfoForm = this.fb.group({
      id:[this.workerId, Validators.required], /// This is a worker id
      workerId: [this.workerId, Validators.required],
      agencyId: [this.storageService.decrypt(localStorage.getItem('agentId')), Validators.required],
      paymentMethod: [this.complianceInformation?.paymentMethod??"", Validators.required],
      employmentStartDate: [this.complianceInformation?.employmentStartDate, Validators.required],
      contractEndDate: [this.complianceInformation?.contractEndDate, Validators.required],
      nextCheckDate: [this.complianceInformation?.nextCheckDate, Validators.required],

    });

    this.complianceInformationForm = this.fb.group({
      id:[this.workerId, Validators.required], /// This is a worker id
      workerId: [this.workerId, Validators.required],
      agencyId: [this.storageService.decrypt(localStorage.getItem('agentId'))],
      rightToWork: [this.complianceInformation?.rightToWork],
      restrictions: [this.complianceInformation?.restrictions],
      dbsNumber: [this.complianceInformation?.dbsNumber],
      expiry: [this.complianceInformation?.expiry]
    });

  }


  toggleEdit(){
    this.edit = !this.edit;
    console.log(this.editInfoForm.value);
    console.log(this.complianceInformation);
    this.editInfoForm = this.fb.group({
      id: [this.worker.id, Validators.required],
      workerId: [this.workerId, Validators.required],
      agencyId: [this.storageService.decrypt(localStorage.getItem('agentId'))],
      paymentMethod: [this.complianceInformation?.paymentMethod??"", Validators.required],
      employmentStartDate: [this.complianceInformation?.employmentStartDate, Validators.required],
      contractEndDate: [this.complianceInformation?.contractEndDate, Validators.required],
      nextCheckDate: [this.complianceInformation?.nextCheckDate, Validators.required],
    });
  }
  toggleEdit2(){
    this.edit2 = !this.edit2;
  }
  toggleEditCompliance(){
    this.editCompliance = !this.editCompliance
  }
  toggleAddTraining (){

    this.editCompliance = !this.edit2;
  }

  getWorker(){

    this.workerService.getWorkerById(this.workerId).subscribe(
      data => {
        this.worker = data;
        // console.log(this.worker)
        // this.agencyId = data.agencyId;
      }
    );
  }

  getAllTrainings(){
    this.workerService.getAllTrainings().subscribe(
      data => {
        // console.log('datadatadatadatadata' ,data)
        this.trainingAll = data;
      }
    );
  }
  getAllCompliances(){
    this.workerService.getAllCompliances().subscribe(
      data => {
        // console.log('datadatadatadatadata' ,data)
        this.complianceAll = data;
      }
    );
  }

  getAllServices(){
    this.servicesService.getAllServices().subscribe(
      data => {
        this.services = data;
        // console.log("----------------------",this.services)
      }
    );
  }

  openCertificate(enrolmentId){
    this.workerService.getOnlineTrainingCertificate(enrolmentId).subscribe(
      data => {
        window.open(data.data.certificate_link.url, "_blank");

      }
    );
  }

  // getWorkerInfo(){
  //   this.workerService.getWorkerInfoById(this.workerId).subscribe(
  //     data => {
  //       this.workerInfo = {id:data.id,assignmentCodeId:data.assignmentCodeId, employmentNumber : data.employmentNumber,nationality : data.nationality,dob : data.dob,gender : data.gender};
  //       let agencyId =  data?.agencyId ? data.agencyId : this.agencyId;
  //       if(  this.storageService.decrypt(localStorage.getItem('userType')) != 'client'   )
  //         this.agencyService.getAgencyWorkerProperties(this.workerId,agencyId).subscribe(
  //           dataPrWorkerProperty => {
  //             this.workerInfo = { id:data.id, assignmentCodeId:data.assignmentCodeId, employmentNumber : data.employmentNumber, paymentMethod :dataPrWorkerProperty?.paymentMethod , employmentStartDate : dataPrWorkerProperty?.employmentStartDate, contractEndDate : dataPrWorkerProperty?.contractEndDate , nextCheckDate :  dataPrWorkerProperty?.nextCheckDate, nationality : data.nationality,dob : data.dob,gender : data.gender};
  //           },
  //           err => { }
  //         );
  //     },
  //     err => {
  //
  //       if(err.status == 0){
  //         this.toast.error('Network Connection Failure');
  //       }
  //       else if(err.error?.message){
  //         this.toast.error(err.error.message);
  //       }else if(err.status == 500){
  //         this.toast.error('Internal Server Error')
  //       }
  //       else{
  //         this.toast.error('Request Failed: ' + err.status);
  //       }
  //     }
  //   );
  // }

  getWorkerJobCount(){
    this.workerService.getWorkerJobCount(this.workerId).subscribe(
      data => {
        this.jobCounts =
          [
            {asignmentCode : "678", jobs : "9", hrs : "88"},
            {asignmentCode : "105", jobs : "3", hrs : "60"},
            {asignmentCode : "307", jobs : "7", hrs : "95"},
            {asignmentCode : "624", jobs : "2", hrs : "66"},
          ]
        ;// delete this devip
        //this.jobCounts = data; // uncomment this devip
      }
    );
  }
  getWorkerJobs(){
    this.workerService.getWorkerJobs(this.workerId).subscribe(
      data => {
        this.jobs =
          [
            {id : "1", job : "Nurse"},
            {id : "2", job : "Cleaner"},
            {id : "3", job : "Driver"}
          ]
        ;// delete this devip
        //this.jobs = data; // uncomment this devip
      }
    );
  }


  openDoc(url){
    this.workerService.getContentTpye(url).subscribe(res => {
      if(res.headers.get('Content-Type')!='application/pdf') {
        return window.open(url);
      }else{
        this.viewDoc(url);
      }
    });
  }

  viewDoc(url){
    this.workerService.downloadPDF(url).subscribe(res => {
      console.log(res);
      if(res==null)
        window.open(url, '_blank');
      const fileURL = URL.createObjectURL(res);
      window.open(fileURL, '_blank');
    });
  }

  getWorkerTrainings(){
    this.workerService.getAgencyWorkerTrainings(this.workerId, this.agencyId).subscribe(
      data => {
        this.trainings = data; // uncomment this devip
      }
    );
  }

  getWorkerCompliances(){
    this.workerService.getAgencyWorkerCompliances(this.workerId, this.agencyId).subscribe(
      data => {
        this.compliances = data; // uncomment this devip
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


  updateAgencyWorkerInfo(form: UntypedFormGroup){
    if(form.valid){
      console.log(form.value);
      this.agencyService.updateAgencyWorkerProperties(form.value).subscribe(
        resp => {
          this.toggleEdit();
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


  toggleFitToWork(value){
    if(value == 'yes')
    {
      this.fitToWork = true;
    }
    else{
      this.fitToWork = false;
    }

  }

  submitFitToWork(){
    this.workerService.updateFitToWork(this.workerId,this.fitToWork).subscribe(
      resp => {
        this.getWorkerJobs();
        this.toast.success('Worker Fit To Work Updated Successfully');
      }
    );
  }


  addTraining(form: UntypedFormGroup){
    // console.table(form.value);
    if(form.valid){
      form.value.workerId =this.workerId ;
      form.value.agencyId =this.agencyId ;
      // console.log("----------", form.value);


      this.workerService.addTraining(form.value).subscribe(
        resp => {
          this.closeModals();
          this.getWorkerTrainings();
          this.toast.success('Worker Training Added Successfully');
        }
      );
    }
    else{
      this.toast.warning('Missing Required Info.');
    }
  }

  updateTraining(form: UntypedFormGroup, status: string){
    form.value.id =this.activeTraining.id ;
    form.value.status = status ;
    console.log(form.value);
    if(form.valid){

      this.workerService.updateTraining(form.value).subscribe(
        resp => {
          this.closeModals();
          this.getWorkerTrainings();
          this.toast.success('Worker Training Updated Successfully');
        }
      );
    }
    else{
      console.log(form.value);
      this.toast.warning('Missing Required Info.');
    }
  }

  addWorkerCompliance(form: UntypedFormGroup){
    // console.table(form.value);
    form.value.serviceId = 1;
    if(form.valid){
      form.value.workerId =this.workerId ;
      form.value.agencyId =this.agencyId ;
      // console.log("----------", form.value);


      this.workerService.addCompliance(form.value).subscribe(
        resp => {
          this.closeModals();
          this.getWorkerTrainings();
          this.toast.success('Worker Compliance Added Successfully');
        }
      );
    }
    else{
      this.toast.warning('Missing Required Info.');
    }
  }

  updateCompliance(form: UntypedFormGroup, status: string){
    form.value.id =this.activeTraining.id ;
    form.value.status = status ;
    console.log(form.value);
    if(form.valid){

      this.workerService.updateCompliance(form.value).subscribe(
        resp => {
          this.closeModals();
          this.getWorkerTrainings();
          this.toast.success('Worker Compliance Updated Successfully');
        }
      );
    }
    else{
      console.log(form.value);
      this.toast.warning('Missing Required Info.');
    }
  }

  getWorkComplianceInformation(){
    // console.log(this.storageService.decrypt(localStorage.getItem('userType')))

      this.workerService.getWorkComplianceInformation(this.storageService.decrypt(localStorage.getItem('workerId')), this.agencyId).subscribe(
        data => {
          this.complianceInformation = data;
          console.log(this.complianceInformation)
        }
      );

  }

  // updateComplianceInformation(form: FormGroup){
  //   // console.table(form.value);
  //   if(form.valid){
  //     this.workerService.updateComplianceInformation(form.value).subscribe(
  //       resp => {
  //         this.toggleEditCompliance();
  //         this.getWorkComplianceInformation();
  //         this.toast.success('Worker Compliance Information Updated Successfully');
  //       },
  //       err => {
  //
  //         if(err.status == 0){
  //           this.toast.error('Network Connection Failure');
  //         }
  //         else if(err.error?.message){
  //           this.toast.error(err.error.message);
  //         }else if(err.status == 500){
  //           this.toast.error('Internal Server Error')
  //         }
  //         else{
  //           this.toast.error('Request Failed: ' + err.status);
  //         }
  //       }
  //     );
  //   }
  //   else{
  //     this.toast.warning('Missing Required Info.');
  //   }
  // }

  getWorkerNotes(){
    this.workerService.getWorkerNotes(this.workerId).subscribe(
      data => {
        this.notes = [
          {id : "1", note : "Worker note 1"},
          {id : "2", note : "Worker note 2"},
          {id : "3", note : "Worker note 3"},
          {id : "4", note : "Worker note 4"},
        ]; // delete this devip
        //this.notes = data; // uncomment this devip
      }
    );
  }

  addNote(form: UntypedFormGroup){
    // console.table(form.value);
    if(form.valid){
      this.workerService.addNote(form.value).subscribe(
        resp => {
          this.closeModals();
          this.getWorkerNotes();
          this.toast.success('Worker Note Added Successfully');
        }
      );
    }
    else{
      this.toast.warning('Missing Required Info.');
    }
  }

  addJob(form: UntypedFormGroup){
    // console.table(form.value);
    if(form.valid){
      this.workerService.addJob(form.value).subscribe(
        resp => {
          this.closeModals();
          this.getWorkerJobs();
          this.toast.success('Worker Job Added Successfully');
        }
      );
    }
    else{
      this.toast.warning('Missing Required Info.');
    }
  }

  removeJob(id){
    this.workerService.removeJob(id).subscribe(
      resp => {
        this.getWorkerJobs();
        this.toast.success('Worker Removed Successfully');
      }
    );
}

  openModal(modal){
    this.modalService.open(modal, {centered: true});
  };

  selectedTraining(training){
    // console.log(training);
    this.activeTraining = training;
  };

  closeModals(){
    this.modalService.dismissAll();
  };




  getApplication(){
    this.formsService.getAgencyWorkerApplication(this.workerId, this.agencyId).subscribe(

      data => {
        if(data.submitted){
          this.application = data;
        }else{
          this.application = null;
        }
        console.log(this.application);

      }
    );
  }
  getBank(){
    this.workerService.getWorkerBank(this.workerId).subscribe(
      data => {
        this.bankingDetails = data;


      }
    );
  }

  getHmrc(){
    this.formsService.getAgencyWorkerHmrc(this.workerId, this.agencyId).subscribe(
      data => {
        // this.addHmrcForm = this.fb.group(data);

        this.hmrcDetails = data;


      }
    );
  }

  getOccupational(){
    this.formsService.getAgencyWorkerOccupational(this.workerId, this.agencyId).subscribe(
      data => {
        this.occupationalDetails = data;


      }
    );
  }



  checkExpiry(date){
    date = this.formatDate(date);
    var d = new Date(date);
    var dnow =  new Date();
    var d30 =  new Date();
    d30.setDate(dnow.getDate()+30);

    if(d30> d && d > dnow){
      return "alert";
    }
    if(d30> d){
      return "expired";
    }
    return null;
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
