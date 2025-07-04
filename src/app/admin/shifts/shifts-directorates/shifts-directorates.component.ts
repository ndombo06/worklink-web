import { AuthService } from './../../../shared/services/auth.service';
import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { ClientService } from 'src/app/shared/services/client.service';
import { ShiftService } from 'src/app/shared/services/shift.service';
import { StorageService } from 'src/app/shared/services/storage.service';
declare var $: any;
@Component({
    selector: 'app-shifts-directorates',
    templateUrl: './shifts-directorates.component.html',
    styleUrls: ['./shifts-directorates.component.css'],
    standalone: false
})
export class ShiftsDirectoratesComponent implements OnInit {

  directorates: any;
  locations: any;
  selectedDirectorate: any;

  locationFilter:number = null;


  addForm: UntypedFormGroup;
  editForm: UntypedFormGroup;

  page = 1;
  pageSize = 20;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  userType: string;
  clients: any;
  searchCriteria: string = null;

  constructor(
    private shiftsService: ShiftService,
    private toast: ToastrService,
    private clientService: ClientService,
    private modalService: NgbModal,
    private agencyService: AgencyService,
    private storageService: StorageService,
    private fb: UntypedFormBuilder,
    private authService: AuthService
  ) {
    this.userType = authService.getUserType();
   }

  ngOnInit(): void {
    this.getDirectorates();

    this.editForm = this.fb.group({
      id: 0
    });

    this.getLocations();
    if(this.userType=="agency")this.getClients();
  }

  getClients(){
     this.clientService.getPaginatedClients(0, 1000, null,null, null, this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
      data => {this.clients = data.content}
    );
  }


  handleClientSelection(){
    let ref = $('#myClient').val();
    console.log("Getting locations", ref);
  }

  formInit(modal){
    this.addForm = this.fb.group({
      shiftLocationId: ['', Validators.required],
      clientId: [ this.storageService.decrypt(localStorage.getItem('clientId')), Validators.required],
      name: ['', Validators.required],
      postCode: [ '', Validators.required],
      phoneNumber: ['', Validators.required],
    });

    this.openModal(modal);
  }

  handlePageChange(event) {

    if(event == 'next'){
      this.page += 1;
    }
    else if(event == 'prev' && this.page != 1){
      this.page -= 1;
    }

    this.getDirectorates();
  }

  getDirectorates(){
    this.shiftsService.getPaginatedShiftDirectorates(this.searchCriteria, this.locationFilter, this.page - 1, this.pageSize).subscribe(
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
      }
    );
  }

  getLocations(){
    this.shiftsService.getPaginatedShiftLocations(this.page - 1, 1000).subscribe(
      data => {
        this.locations = data.content;
        console.log(this.locations);
      }
    );
  }

  openModal(modal) {
    this.modalService.open(modal, {centered: true});
  }

  deleteDirectorate(){

    if(this.selectedDirectorate.id){
      this.shiftsService.deleteShiftDirectorate(this.selectedDirectorate.id).subscribe(
        resp => {
          // console.table(resp);
          this.modalService.dismissAll();
          this.getDirectorates();
          this.toast.success('Directorate Deleted Successfully');
        }
      );
    }
    else{
      this.toast.warning('Missing Required Info');
    }
  }

  newDirectorate(form: UntypedFormGroup){
    console.table(form.value);

    if(form.valid){
      this.shiftsService.createShiftDirectorate(form.value).subscribe(
        resp => {
          this.modalService.dismissAll();
          this.getDirectorates();
          this.toast.success('Directorate Added Successfully');
        }
      );
    }
    else{
      this.toast.warning('Missing Required Info');
    }
  }

  updateDirectorate(form: UntypedFormGroup){
    console.log(form.value);

    if(form.valid){
      this.shiftsService.updateShiftDirectorate(form.value).subscribe(
        resp => {
          // console.table(resp);
          this.modalService.dismissAll();
          this.getDirectorates();
          this.toast.success('Directorate Updated Successfully');
        }
      );
    }
    else{
      this.toast.warning('Missing Required Info');
    }
  }

  loadDirectorate(ref, modal, edit){
    if(ref){
      this.directorates.forEach(r => {
        if(r.id == ref){
          this.selectedDirectorate = r;
        }
      });

      if(edit && this.selectedDirectorate){
        this.editForm = this.fb.group({
          id: [this.selectedDirectorate.id, Validators.required],
          locationId: [this.getLocationId(this.selectedDirectorate.location), Validators.required],
          name: [this.selectedDirectorate.name, Validators.required],
          postCode: [this.selectedDirectorate.postCode, Validators.required],
          phoneNumber: [this.selectedDirectorate.phoneNumber, Validators.required],
        });
      }
    }

    if(modal){
      this.openModal(modal);
    }
  }

  getLocationId(ref){
    let lid;

    if(ref){
      this.locations?.forEach(r => {
        if(r.name == ref){
          lid = r.id;
        }
      });
    }

    return lid;
  }

}
