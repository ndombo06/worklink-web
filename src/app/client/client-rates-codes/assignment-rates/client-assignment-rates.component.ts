import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ShiftService } from './../../../shared/services/shift.service';
import { AssignmentCodeService } from './../../../shared/services/assignment-code.service';
import { ClientService } from './../../../shared/services/client.service';
import { AgencyService } from './../../../shared/services/agency.service';
import { ToastrService } from 'ngx-toastr';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { StorageService } from 'src/app/shared/services/storage.service';
import { AuthService } from 'src/app/shared/services/auth.service';
declare var $: any;

@Component({
    selector: 'app-client-assignment-rates',
    templateUrl: './client-assignment-rates.component.html',
    styleUrls: ['./client-assignment-rates.component.css'],
    standalone: false
})
export class ClientAssignmentRatesComponent implements OnInit {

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
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  addForm: UntypedFormGroup;
  addForm1: UntypedFormGroup;
  editForm: UntypedFormGroup;
  editForm1: UntypedFormGroup;

  assignmentCodeId='';
  directorate='';
  agencyId:number;
  userType: any;

  constructor(
    private fb: UntypedFormBuilder,
    private toast: ToastrService,
    private agencyService: AgencyService,
    private clientService: ClientService,
    private assignmentService: AssignmentCodeService,
    private shiftsService: ShiftService,
    private authService: AuthService,
    private storageService: StorageService
  ) {    this.userType = authService.getUserType();   }

  ngOnInit(): void {
    this.clientId = this.storageService.decrypt(localStorage.getItem('clientId'));
    this.getAgencies();
    this.addForm1 = this.fb.group({
      agency: ['',Validators.required],
      directorateId1: ['', Validators.required],
      asscode1: ['', Validators.required]
    });

  }

  getAssRates(){
    this.agencyService.getClientAssRates( this.storageService.decrypt(localStorage.getItem('clientId'))).subscribe(
      data => {
        this.assRates = data;
        console.table(this.assRates);
      }
    );
  }

  getAgencies(){
    // this.agencyService.getPaginatedAgencies(0, 100).subscribe(
    this.clientService.getPaginatedClientAgencies(0, 100, this.storageService.decrypt(localStorage.getItem('clientId'))).subscribe(
      data => {
        // console.table(data.content);

        this.agencies = data.content;
        this.agencyId = this.agencies[0].id;
        this.updateFilters();
        this.getAssRates();
      },
      err => {




      }
    );
  }

  getCodes(){
    if(this.userType=='agency'){this.assignmentService.getPaginatedAgencyAssignmentCodes(this.agencyId).subscribe(
      data => {
        console.table(data.content);
        if(this.userType == 'admin'){
          this.totalItems = data.totalElements;
          this.first = data.first;
          this.last = data.last;

          if(this.page * this.pageSize > data.totalElements){
            this.showin = data.totalElements;
          }
          else{
            this.showin = this.page * this.pageSize;
          }
          let array = data.content;
          array.sort(function(a, b){
              if(a.name < b.name) { return -1; }
              if(a.name > b.name) { return 1; }
              return 0;
          })

          this.assCodes = array;
        }
        else{
          this.totalItems = data.length;
          this.first = true;
          this.last = true;

          if(this.page * this.pageSize > data.length){
            this.showin = data.length;
          }
          else{
            this.showin = this.page * this.pageSize;
          }

          this.assCodes = data;
        }
      },
      err => {




      }
    );
  }else{
   this.assignmentService.getPaginatedAssignmentCodes(0,1000).subscribe(
      data => {
        console.table(data.content);
        if(this.userType == 'admin'){
          this.totalItems = data.totalElements;
          this.first = data.first;
          this.last = data.last;

          if(this.page * this.pageSize > data.totalElements){
            this.showin = data.totalElements;
          }
          else{
            this.showin = this.page * this.pageSize;
          }
          let array = data.content;
          array.sort(function(a, b){
              if(a.name < b.name) { return -1; }
              if(a.name > b.name) { return 1; }
              return 0;
          })

          this.assCodes = array;
        }
        else{
          this.totalItems = data.length;
          this.first = true;
          this.last = true;

          if(this.page * this.pageSize > data.length){
            this.showin = data.length;
          }
          else{
            this.showin = this.page * this.pageSize;
          }

          this.assCodes = data;
        }
      },
      err => {




      }
    );}
  }

  getDirectorates(){
    if(this.userType=='agency'){this.shiftsService.getPaginatedAgencyShiftDirectorates(this.agencyId, this.page - 1, this.pageSize).subscribe(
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

        let array = data.content;
        array.sort(function(a, b){
            if(a.name < b.name) { return -1; }
            if(a.name > b.name) { return 1; }
            return 0;
        })

        this.directorates = array;
      },
      err => {




      }
    );}else{
    this.shiftsService.getPaginatedClientShiftDirectorates(this.clientId, this.page - 1, this.pageSize).subscribe(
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

        let array = data.content;
        array.sort(function(a, b){
            if(a.name < b.name) { return -1; }
            if(a.name > b.name) { return 1; }
            return 0;
        })

        this.directorates = array;
      },
      err => {




      }
    );}
  }

  updateFilters(){
    this.getCodes();
    this.getDirectorates();
  }
}
