import { ClientService } from 'src/app/shared/services/client.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AssignmentCodeService } from './../../../shared/services/assignment-code.service';
import { AgencyService } from './../../../shared/services/agency.service';
import { ToastrService } from 'ngx-toastr';
import { TrainingService } from './../../../shared/services/training.service';
import { ActivatedRoute, Router } from '@angular/router';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { WorkerService } from 'src/app/shared/services/worker.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import {Component, OnInit, ViewEncapsulation} from '@angular/core';
// import {MatCalendarCellClassFunction} from '@angular/material/datepicker';
import { MatCalendarCellClassFunction, MatCalendarCellCssClasses } from '@angular/material/datepicker';
import { DatePipe } from '@angular/common';
import { AuthService } from 'src/app/shared/services/auth.service';
import { ShiftService } from 'src/app/shared/services/shift.service';
import { concat } from 'rxjs';
import { environment } from 'src/environments/environment';

declare var $: any;

@Component({
    selector: 'app-new-training',
    templateUrl: './new-training.component.html',
    styleUrls: ['./new-training.component.css'],
    encapsulation: ViewEncapsulation.None,
    standalone: false
})
export class NewTrainingComponent implements OnInit {

  addForm: UntypedFormGroup;
  loader: boolean;
  bookingConflicts = [];
  isAgencyPaying = false;
  trainingId :any;



  currency = environment.currency;


  page = 1;
  pageSize = 20;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;



  quest: boolean;
  workerids: Array<any> = [];
  agencies: any;
  locations: any;
  types: any;
  workers: any;
  directorates: any;
  assCodes: any;
  date = new Date();
  date1 = ( this.date.getFullYear() +"-"+ String(this.date.getMonth()+1).padStart(2, '0') +"-"+ String(this.date.getDate()).padStart(2, '0')  );
  trainings = ["0"];
  systemTrainings: any;


  row: any = {
    'startdate':this.date1 ,
    'starttime':'00:00' ,
    'enddate':this.date1  ,
    'endtime':'00:00' ,
    'breaktimehr': '0',
    'breaktime': '0',
    'breaktimemins': '0',
    'worker':"",
    'agency':"",
    'numberoftrainings':'1',
    'minend':this.date1
  };
  trainingrow: any= {
  };


  location: number;
  activeTraining: any;
  conflicts=[];
  toggleDate: any = 99999;
  currentBookings: any;
  bookedTrainings: any;
  unavailableDates: any[];
  userType: any;
  clientId: any;
  agencyId: any;
  clients: any;
  createdTraining: any;
  bookings: any;
  duplicatedParticipant: any;
  trainers: any;
  agencyTrainings: any;
  trainingsManager: any;
  vacanciesOnCreate: any;

  constructor(
    private fb: UntypedFormBuilder,
    private router: Router,
    private trainingService: TrainingService,
    private shiftService: ShiftService,
    private toast: ToastrService,
    private agencyService: AgencyService,
    private assignmentService: AssignmentCodeService,
    private modalService: NgbModal,
    private activateRoute: ActivatedRoute,
    private authService: AuthService,
    private clientService: ClientService,
    private workerService: WorkerService,
    private storageService: StorageService
  ) {

    this.activateRoute.params.subscribe((params) => {
      this.trainingsManager = params["manager"]??"self";

      this.userType = authService.getUserType();
      this.agencyId = this.storageService.decrypt(localStorage.getItem('agentId'));
      this.clientId = this.storageService.decrypt(localStorage.getItem('clientId'));
      this.initAddForm();

    });



   }

  ngOnInit(): void {

    this.getLocations();
    this.getWorkers();
    this.getAgencies();
    this.getTrainings();
    this.getTrainers();
  }


  initAddForm(){

    this.addForm = this.fb.group({
      notes: [" "],
      name: [" "],
      agencyIds: [(this.trainingsManager!='self')?[this.agencyId]:[]],
      breakTime: [''],
      agencyId: [this.userType=="agency"?this.agencyId:1 ],
      trainerId: [''],
      directBooking: [false],
      isAgencyPaying: [false],
      trainingId: [this.clientId??"", Validators.required],
      publishToAllWorkers: [false],
      publishToAllAgencies: [false],
      startDate: [''],
      startDateTime: [''],
      getFeedback: [true, Validators.required],
      startTime: [''],
      endDateTime: [''],
      endDate: [''],
      postCode: ['', Validators.required],
      supervisor: ['', Validators.required],
      endTime: [''],
      shiftLocationId: ['', Validators.required],
      address: ['', Validators.required],
      status: ['NEW', Validators.required],
      trainingCost: ['', Validators.required],
      vacancies: ['', Validators.required],

    });
  }

  getTrainings(){
    if(this.addForm.value.trainerId!=null){
      this.trainingService.getPaginatedAgencyTraining(this.agencyId).subscribe(
      data => {

          this.totalItems = data.totalElements;
          this.first = data.first;
          this.last = data.last;

          if(this.page * this.pageSize > data.totalElements){
            this.showin = data.totalElements;
          }
          else{
            this.showin = this.page * this.pageSize;
          }
          let array = data;
          array?.sort(function(a, b){
              if(a.name < b.name) { return -1; }
              if(a.name > b.name) { return 1; }
              return 0;
          })

          this.trainings = array;



      }
    );
  }
}

  getAgencies(){
    this.agencyService.getPaginatedAgencies(0, 100, "").subscribe(
      data => {
        // console.table(data.content);

        let array = data.content;
        array.sort(function(a, b){
            if(a.name < b.name) { return -1; }
            if(a.name > b.name) { return 1; }
            return 0;
        })

        this.agencies = array;
      }
    );
  }



  getAgencyTrainigs(){

    if(this.addForm.value.trainerId!=null){
        this.trainingService.getPaginatedAgencyTraining(this.addForm.value.trainerId).subscribe(
        data => {

            this.totalItems = data.totalElements;
            this.first = data.first;
            this.last = data.last;

            if(this.page * this.pageSize > data.totalElements){
              this.showin = data.totalElements;
            }
            else{
              this.showin = this.page * this.pageSize;
            }
            let array = data;
            array?.sort(function(a, b){
                if(a.name < b.name) { return -1; }
                if(a.name > b.name) { return 1; }
                return 0;
            })

            this.agencyTrainings = array;



        }
      );
    }
}


  getTrainers(){
    this.agencyService.getTrainers().subscribe(
      data => {
        // console.table(data.content);

        let array = data;
        array?.sort(function(a, b){
            if(a.name < b.name) { return -1; }
            if(a.name > b.name) { return 1; }
            return 0;
        })

        this.trainers = array;
      }
    );
  }

  formatDate(date){
    const myArray = date?.split("/");
    if(myArray?.length>=2){
      let formateddate =myArray[2] + "-" +myArray[1] +"-"+myArray[0] ;
      return formateddate;
    }else{
      return date;
    }
  }

  formatDate2(date: Date){
    let mm: string = (date.getUTCMonth() + 1).toString();
    let dd: string = (date.getUTCDate() +1).toString();
    if(mm.length==1){
      mm = '0' + mm;
    }else mm = mm
    if(dd.length==1){
      dd = '0' + dd;
    }

    return date.getUTCFullYear() + '-' + mm + '-' + dd
  }



  getLocations(){
    this.shiftService.getPaginatedShiftLocations(this.page - 1, 1000).subscribe(
    // this.trainingService.getPaginatedClientTrainingLocations(this.clientId, 0, 100).subscribe(
      data => {
        // console.table(data);
        this.locations = data.content;
      }
    );
  }




  createTraining(form: UntypedFormGroup, publishToAllWorkers, modal?){
    console.log(form.value);
    this.createdTraining = null;
    let startDate =  form.value.startDate + " "+ form.value.startTime
    let endDate =  form.value.endDate + " "+ form.value.endTime
    form.patchValue({
      directBooking: false,
      trainingLocationId : this.location,
      startDateTime : startDate,
      publishToAllWorkers : publishToAllWorkers,
      isAgencyPaying: this.isAgencyPaying,
      endDateTime : endDate,
      breakTime :  form.value.breakTime!=null ? form.value.breakTime:null,
      trainerId: form.value.agencyId
    });


    if(form.valid){

    if(this.addForm.value.publishToAllAgencies==true){
      this.addForm.patchValue({
        agencyIds :[]
      });
    }
        this.trainingService.createTrainingSession(form.value).subscribe(
          resp => {
            this.vacanciesOnCreate = this.addForm.value.vacancies;

            this.toast.success('New Training Created');
            this.createdTraining = resp;
            this.closeModals();
            this.openModal(modal);
            form.reset();
            this.initAddForm();


          }
        );
    }

    else{
      this.toast.warning('Missing Required Info.');
    }
  }

  bookWorkers(  ){

    const bookings = [...this.bookings, "0"];

    console.log("bookinngs are" , bookings);


    let checkNull = "0";

    if(this.hasDuplicates( bookings)){
      this.toast.warning("There are duplicated participants.");
    }else {

      while(bookings.includes("0")){

        const index =  bookings.indexOf("0", 0);
        if (index > -1) {
           bookings.splice(index, 1);
        }

        console.log(checkNull in bookings,"bookinngs are" , bookings);

      }


      if( bookings.length==0){
         this.toast.warning("Select trainees to book.");
      }
      else{
        this.trainingService.bookWorkers(this.agencyId,this.createdTraining.id, bookings).subscribe(
          resp => {
              this.toast.success('Worker Booked Successfully.');
              this.modalService.dismissAll();
              this.newPage();

          }
        );
      }
  }

  }

  newPage(){
    this.router.navigate(['/agency/trainings/list/'+this.trainingsManager]);
  }

  updateBookings(){

    let conflict = false;

    for(let i = 0; i<this.bookings.length; i++){
      let id = $('#worker'.concat(i.toString())).val();
      this.bookings[i] = id;

      if(this.hasDuplicates(this.bookings)){
        this.toast.warning("There are duplicated participants.");
      }
    }

    console.log(this.bookings)

  }


  hasDuplicates(array) {
    this.duplicatedParticipant = 90000;
    var valuesSoFar = Object.create(null);
    for (var i = 0; i < array.length; ++i) {
      console.log(array);
        var value = array[i];
        if (value in valuesSoFar && value !="0") {
          this.duplicatedParticipant = i;
            return true;
        }
        valuesSoFar[value] = true;
    }
    this.duplicatedParticipant = 90000;
    return false;
}


  checkWorker(i){

      return this.trainings[i];

  }

  trainingsPage(){
    this.router.navigate(['/client/trainings/list']);
  }

  dismissModal(){
    this.modalService.dismissAll();
    // this.trainings = []
    this.workerids = [];

  }


  openModal(modal){
    console.log(this.addForm.value);
    if(this.addForm.value.publishToAllWorkers==true){
      this.addForm.patchValue({
        agencyIds :["0"]
      });
    }
    if(this.addForm.valid){
      this.bookingConflicts = [];
      // this.trainings = [];
      this.bookings = [];
      let i = this.addForm.value.vacancies+1-1;


      while(i>0){
        // this.trainings = [...this.trainings,"0"];
        this.bookings = [...this.bookings,"0"];
        i-=1;
        console.log(i, this.bookings)
      }

      this.addForm.patchValue({
        trainingLocationId : $('#locationId').val(),
      });
      this.modalService.dismissAll();

      this.modalService.open(modal,  {centered: true, fullscreen: true});
    }else{
      this.toast.warning("Fill in all details")
    }
  };

  closeModals(){ this.modalService.dismissAll();}


  getWorkers(){

    this.loader = true;
    let info = {
      agencyId: this.addForm.value.agentIds
    };

    this.agencyService.getPaginatedAgencyWorkers(0,1000, this.agencyId).subscribe(
      data => {
        console.table(data);
        this.workers = data.content;
        this.workers = [ {
          id:0,
          firstname: "Select a ",
          lastname: "worker..."
        }, ...this.workers]

      }
    );
  }



  checkPermission(perm: string): boolean {
    var permissions = JSON.parse(this.storageService.decrypt(localStorage.getItem('permissions')));
    var allowed = false;

    for(var i = 0; i<permissions.length; i++){
      if(permissions[i].authority==perm){
        allowed = true;
        break;
      }
    }

    return allowed;
  }


  checkForm(){
    if(this.addForm.value.startDate>this.addForm.value.endDate){
      this.addForm.patchValue({
        endDate: this.addForm.value.startDate
      })

      this.toast.info("Auto adjusted end date. The end date cannot be before the start date.");
    }
  }


}


