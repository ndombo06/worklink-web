import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ShiftService } from './../../../shared/services/shift.service';
import { AssignmentCodeService } from './../../../shared/services/assignment-code.service';
import { ClientService } from './../../../shared/services/client.service';
import { AgencyService } from './../../../shared/services/agency.service';
import { ToastrService } from 'ngx-toastr';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { StorageService } from 'src/app/shared/services/storage.service';
declare var $: any;

@Component({
    selector: 'app-assignment-rates',
    templateUrl: './assignment-rates.component.html',
    styleUrls: ['./assignment-rates.component.css'],
    standalone: false
})
export class AssignmentRatesComponent implements OnInit {

  addMode: boolean = true;
  assRates: any;
  selectedRate: any;
  agencies: any;
  directorates: any;
  locations: any;
  assCodes: any;
  clients: any;
  types: any;

  selDay: string;
  clientId: number;
  clientId1: number;
  rateId: number;

  page = 1;
  pageSize = 25;

  addForm: UntypedFormGroup;
  addForm1: UntypedFormGroup;
  editForm: UntypedFormGroup;
  editForm1: UntypedFormGroup;

  filterc='';
  filterd='';
  filtere='';
  filtert='';

  constructor(
    private fb: UntypedFormBuilder,
    private toast: ToastrService,
    private agencyService: AgencyService,
    private clientService: ClientService,
    private assignmentService: AssignmentCodeService,
    private shiftsService: ShiftService,
    private modalService: NgbModal,
    private storageService: StorageService
  ) { }

  ngOnInit(): void {
    this.getAssRates();
    // this.getAgencies();
    this.getCodes();
    this.getClients();
    this.getTypes();

    this.addForm = this.fb.group({
      agencyId: this.storageService.decrypt(localStorage.getItem('agentId')),
      assignmentCodeId: ['', Validators.required],
      clientId: ['', Validators.required],
      clientRate: [''],
      dayOfWeek: ['', Validators.required],
      endTime: ['', Validators.required],
      payeRate: ['', Validators.required],
      privateRate: ['', Validators.required],
      shiftTypeId: ['', Validators.required],
      startTime: ['', Validators.required],
      umbrellaRate: ['', Validators.required],
      directorateId: [''],
      locationId: [''],
      // locationId1: ['', Validators.required]
    });

    this.addForm1 = this.fb.group({
      clientId1: ['', Validators.required],
      directorateId1: [''],
      asscode1: ['', Validators.required]
    });
  }

  getLocations(){
    this.shiftsService.getPaginatedShiftLocations(this.page - 1, 1000).subscribe(
            data => {
        // console.table(data);

        this.locations = data.content;
      }
    );
  }

  getLocations1(){
    this.shiftsService.getPaginatedShiftLocations(this.page - 1, 1000).subscribe(
            data => {
        // console.table(data);
        this.locations = data.content;
      }
    );
  }

  handleClientSelection(){
    let ref = $('#myClient').val();
    // console.log(ref);

    if(ref){
      this.clientId = ref;

      this.getDirectorates();
      this.getLocations();
    }
  }

  handleClientSelection1(){
    let ref1 = $('#myClient1').val();
    // console.log(ref);
    this.filterd = '';
    if(ref1){
      this.clientId1 = ref1;

      this.getDirectorates1();
      this.getLocations1();
    }
  }

  handleDirectorateSelection(ele){
    let ref = ele.target.value;

    if(ref){
      let loc;
      this.directorates.forEach(r => {
        if(r.id == ref){
          $('#locationId').val(r.location);
          loc = r.location;
        }
      });

      if(loc){
        this.locations.forEach(r => {
          if(r.name == loc){
            this.addForm.patchValue({ locationId: r.id });
          }
        });
      }

      console.log(this.addForm.value);
    }
  }

  handleDirectorateSelection1(ele){
    let ref = ele.target.value;
    // console.log(ref);

    if(ref){
      let loc;
      this.directorates.forEach(r => {
        if(r.id == ref){
          $('#locationId').val(r.location);
          loc = r.location;
        }
      });


      if(loc){
        this.locations.forEach(r => {
          if(r.name == loc){
            this.addForm1.patchValue({ locationId: r.id });
          }
        });
      }
    }
  }

  getDirectorates(){
    this.shiftsService.getPaginatedClientDirectorates(0, 100, this.clientId).subscribe(
      data => {
        // console.table(data.content);

        this.directorates = data.content;
      }
    );
  }

  getDirectorates1(){
    this.shiftsService.getPaginatedClientDirectorates(0, 100, this.clientId1).subscribe(
      data => {
        // console.table(data.content);

        this.directorates = data.content;
      }
    );
  }

  selectedDay(h){
    // alert(this.addForm.value.dayOfWeek);
    // console.log(h);

    this.selDay = h.target.value;

    //this.getAssRates();
  }

  getAssRates(){
    this.assignmentService.getAgencyAssignmentCodesRate(this.storageService.decrypt(localStorage.getItem('agentId')), null).subscribe(
      data => {
        // console.table(data);

        this.assRates = data;
      }
    );
  }

  getAgencies(){
    this.agencyService.getPaginatedAgencies(0, 100, "").subscribe(
      data => {
        // console.table(data.content);

        this.agencies = data.content;
      }
    );
  }

  getCodes(){
    this.assignmentService.getPaginatedAssignmentCodes(0, 100).subscribe(
      data => {
        // console.log(data);

        this.assCodes = data;
      }
    );
  }

  getClients(){
    this.agencyService.getPaginatedAgencyClients(this.page - 1, this.pageSize, this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
      data => {
        // console.table(data.content);

        this.clients = data.content;
      }
    );
  }

  getTypes(){
    this.shiftsService.getPaginatedShiftTypes(0, 100).subscribe(
      data => {
        // console.table(data.content);

        this.types = data.content;
      }
    );
  }

  toggleMode(){
    if(this.addMode){
      this.addMode = false;
    }
    else{
      this.addMode = true;
    }
  }

  addRate(form: UntypedFormGroup){
    console.table(form.value);

    if(form.valid){
      this.assignmentService.createAssignmentCodesRate(form.value).subscribe(
        resp => {
          // console.table(resp);
          this.toast.success('Rates Added Successfully');
          // this.toggleMode();
          this.getAssRates();
        },
        err => {

          if(err.status == 0){
            this.toast.error('Network Connection Failure');
          }
          else if(err.error?.message){
            this.toast.error(err.error.message);
          }
          else if(err.status == 500){
            this.toast.error('Internal Server Error')
          }

        }
      );
    }
    else{
      this.toast.warning('Missing Required Info.');
    }
  }

  loadRate(ref, modal){
    if(ref){
      this.assRates.forEach(r => {
        if(r.id == ref){
          this.selectedRate = r;
        }
      });

      // console.table(this.selectedRate);

      this.editForm = this.fb.group({
        agencyId: [this.selectedRate.agencyId],
        assignmentCodeId: [this.selectedRate.assignmentCodeId, Validators.required],
        clientRate: [this.selectedRate.clientRate, Validators.required],
        clientId: [this.selectedRate.clientId, Validators.required],
        dayOfWeek: [this.selectedRate.dayOfWeek, Validators.required],
        endTime: [this.selectedRate.endTime, Validators.required],
        id: [this.selectedRate.id, Validators.required],
        payeRate: [this.selectedRate.payeRate, Validators.required],
        privateRate: [this.selectedRate.privateRate, Validators.required],
        shiftTypeId: [this.getShiftType(this.selectedRate.shiftType), Validators.required],
        startTime: [this.selectedRate.startTime, Validators.required],
        umbrellaRate: [this.selectedRate.umbrellaRate, Validators.required]
      });

      this.editForm1 = this.fb.group({
        clientId1: [this.selectedRate.clientId1, Validators.required],
      });

      this.openModal(modal);
    }
  }

  updateRate(form: UntypedFormGroup){
    // console.table(form.value);
    if(form.valid){
      this.assignmentService.updateAssignmentCodesRate(form.value).subscribe(
        resp => {
          // console.table(resp);
          this.toast.success('Rates Updated Successfully');
          // this.toggleMode();
          this.getAssRates();
          this.modalService.dismissAll();
        },
        err => {

          if(err.status == 0){
            this.toast.error('Network Connection Failure');
          }
          else if(err.error?.message){
            this.toast.error(err.error.message);
          }
          else if(err.status == 500){
            this.toast.error('Internal Server Error')
          }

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

  getShiftType(ref){
    if(ref){
      let tid;
      this.types.forEach(r => {
        if(r.name == ref){
          tid = r.id;
        }
      });

      return tid;
    }
  }

  handleSelectedRate(ref, modal){
    if(ref){
      this.rateId = ref;

      if(modal){
        this.modalService.open(modal, {centered: true});
      }
    }
    else{
      this.toast.warning('No Identifier Found.');
    }
  }

  deleteRate(){
    if(this.rateId){
      this.assignmentService.deleteAssignmentCodesRate(this.rateId).subscribe(
        resp => {
          // console.table(resp);
          this.toast.success('Rates Deleted Successfully');
          // this.toggleMode();
          this.getAssRates();
          this.modalService.dismissAll();
        },
        err => {

          if(err.status == 0){
            this.toast.error('Network Connection Failure');
          }
          else if(err.error?.message){
            this.toast.error(err.error.message);
          }
          else if(err.status == 500){
            this.toast.error('Internal Server Error')
          }

        }
      );
    }
  }

}
// changes commited
