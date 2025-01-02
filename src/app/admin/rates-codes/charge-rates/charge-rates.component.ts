import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { OthersService } from './../../../shared/services/others.service';
import { ToastrService } from 'ngx-toastr';
import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { StorageService } from 'src/app/shared/services/storage.service';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { AssignmentCodeService } from 'src/app/shared/services/assignment-code.service';
import { ShiftService } from 'src/app/shared/services/shift.service';
import { ClientService } from 'src/app/shared/services/client.service';
declare var $: any;

@Component({
    selector: 'app-charge-rates',
    templateUrl: './charge-rates.component.html',
    styleUrls: ['./charge-rates.component.css'],
    standalone: false
})
export class ChargeRatesComponent implements OnInit {

  addMode: boolean = true;
  chargeRates: any;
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


  filterc='';
  filterd='';
  filtere='';
  editRate = false;
  editForm: UntypedFormGroup;
  shiftTypes: any;

  constructor(
    private fb: UntypedFormBuilder,
    private toast: ToastrService,
    private agencyService: AgencyService,
    private otherService: OthersService,
    private clientService: ClientService,
    private assignmentService: AssignmentCodeService,
    private shiftsService: ShiftService,
    private modalService: NgbModal,
    private storageService: StorageService
  ) { }

  ngOnInit(): void {
    this.getChargeRates();
    this.getCodes();
    this.getTypes();

    this.addForm = this.fb.group({
      assignmentCodeId: ['', Validators.required],
      chargeRate: ['', Validators.required],
      shiftTypeId: ['', Validators.required],
    });




  }


  getChargeRates(){
    this.otherService.getPaginatedChargeRate(0, 1000).subscribe(
      data => {
        console.table(data);

        this.chargeRates = data.content;
      }
    );
  }

  getCodes(){
    this.assignmentService.getPaginatedAssignmentCodes(0, 100).subscribe(
      data => {
        console.log(data);

        this.assCodes = data.content;
      }
    );
  }

  getTypes(){
    this.shiftsService.getPaginatedShiftTypes(0, 100).subscribe(
      data => {
        // console.table(data.content);

        this.shiftTypes = data.content;
      }
    );
  }


  addRate(form: UntypedFormGroup){
    // console.table(form.value);

    if(form.valid){
      this.otherService.createChargeRate(form.value).subscribe(
        resp => {
          // console.table(resp);
          this.toast.success('Rates Added Successfully');
          // this.toggleMode();
          this.getChargeRates();
        },
        err => {

          if(err.status == 0){
            this.toast.error('Network Connection Failure');
          }
          else if(err.error?.message){
            this.toast.warning(err.error.message);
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

  toggleEditRate(){
       this.editRate = !this.editRate;
  }

  updateRate(rate){
    console.log(rate);
      this.otherService.updateChargeRate(rate).subscribe(
        resp => {
          // console.table(resp);
          this.toast.success('Rates Updated Successfully');
          // this.toggleMode();
          this.getChargeRates();
          this.modalService.dismissAll();
          this.editRate = false;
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

  openModal(modal){
    this.modalService.open(modal, {centered: true, size: 'lg'});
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
      this.otherService.deleteChargeRate(this.rateId).subscribe(
        resp => {
          // console.table(resp);
          this.toast.success('Rates Deleted Successfully');
          // this.toggleMode();
          this.getChargeRates();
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
}
