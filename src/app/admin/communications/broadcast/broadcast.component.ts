import { AuthService } from 'src/app/shared/services/auth.service';
import { AssignmentCodeService } from 'src/app/shared/services/assignment-code.service';
import { Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { ClientService } from 'src/app/shared/services/client.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { StorageService } from 'src/app/shared/services/storage.service';
import { FileService } from 'src/app/shared/services/file.service';
declare var $: any;

@Component({
    selector: 'app-broadcast',
    templateUrl: './broadcast.component.html',
    styleUrls: ['./broadcast.component.css'],
    standalone: false
})
export class BroadcastComponent implements OnInit {

  clients: any;
  sendTo ="";
  agencies:any;
  assCodes: any;
  totalItems: any;
  first: boolean;
  last: boolean;
  showin: any;
  page=1;
  pageSize=20;
  userType: any;
  sendToAssCodes =  [];
  sendToAgencies=[];
  sendToClients=[];
  sendToAll=false;

  broadcastForm: UntypedFormGroup;
  attachment: any;
  notifications: any;
  selectedMessage: any;


  constructor(
    private clientService: ClientService,
    private toast: ToastrService,
    private fileService: FileService,
    private agencyService: AgencyService,
    private modalService: NgbModal,
    private assignmentService: AssignmentCodeService,
    private authService : AuthService,
    private fb: UntypedFormBuilder,
    private storageService: StorageService

  ) {
    this.userType = authService.getUserType();


    this.broadcastForm = this.fb.group({


      title:['',Validators.required],
      body:['',Validators.required],
      sendToAll:[false,Validators.required],
      sendToAllAgency:[false,Validators.required],
      sendToAllClient:[false,Validators.required],
      sendToAllWorker:[false,Validators.required],
      sendToAssCodes:[''],
      sendToIds:[0],
      sendToType:['',Validators.required],
      file:[Validators.required],

      senderType:[this.userType.toUpperCase(),Validators.required],
      sendingAgencyId:[this.storageService.decrypt(localStorage.getItem('agentId'))??0],
      sendingClientId:[this.storageService.decrypt(localStorage.getItem('clientId'))??0],


    });
  }

  ngOnInit(): void {
    this.getAllClients();
    this.getAgencies();
    this.getCodes();
    this.getNotification();

  }

  onChange(event) {
    this.attachment = event.target.files[0];
  }


  selectAgencies(ref){
    console.log("selectAgencies",ref);

    let check = $('#agency-' + ref).is(':checked');
    if(check){
      this.sendToAgencies.includes(ref) ? '' : this.sendToAgencies.push(ref);
      console.log("selectAgencies",ref);

    }
    else{
      console.log("selectAgencies",ref);

      this.sendToAgencies.splice(this.sendToAgencies.indexOf(ref), 1);
    }

  }

  isAgencySelected(ref){
    if(this.sendToAgencies.includes(ref))  return true
    else return false
  }

  isClientSelected(ref){
    if(this.sendToClients.includes(ref))  return true
    else return false
  }

  isAssCodeSelected(ref){
    if(this.sendToAssCodes.includes(ref))  return true
    else return false
  }


  selectClients(ref){
    let check = $('#client-' + ref).is(':checked');

    if(check){
      this.sendToClients.includes(ref) ? '' : this.sendToClients.push(ref);
    }
    else{
      this.sendToClients.splice(this.sendToClients.indexOf(ref), 1);
    }

  }

  selectAssCodes(ref){
    let check = $('#code-' + ref).is(':checked');

    this.broadcastForm.patchValue({
      sendToAllWorker: false
    });

    if(check){
      this.sendToAssCodes.includes(ref) ? '' : this.sendToAssCodes.push(ref);
    }
    else{
      this.sendToAssCodes.splice(this.sendToAssCodes.indexOf(ref), 1);
    }

    console.log("Ass codes selected:",this.sendToAssCodes);

  }



reset(){
}


  broadcast(form: UntypedFormGroup){
    // console.log(form.value);


    if(form.valid){
      console.log("Broadcast sending");

      this.fileService.broadcast(form.value,this.attachment).subscribe(
        resp => {
          console.log("Broadcast sent");

          this.toast.success('Broadcast sent successfully');
          this.getNotification();
        }
      );
    }
    else{
      this.toast.warning('Missing Required Info.');
    }
  }

  getAllClients(){
    this.clientService.getPaginatedClients(0, 100).subscribe(
      data => {
        // console.table(data.content);

        this.clients = data.content;
      }
    );
  }

  getAgencies(){
    if(this.userType != 'client'){
    this.agencyService.getPaginatedAgencies(0, 1000).subscribe(
      data => {
        this.agencies = data.content;
      }
    );}else{
    this.clientService.getPaginatedClientAgencies(this.page - 1, this.pageSize, this.storageService.decrypt(localStorage.getItem('clientId'))).subscribe(
      data => {
        this.agencies = data.content;
      }
    );}
  }


  deleteBroadcast(id){
    this.agencyService.deleteMessage(id).subscribe(
      data => {
        this.modalService.dismissAll();
        this.ngOnInit();
      } )
  }

  getNotification(){
    if(this.userType=='agency'){
    this.agencyService.getAgencyNotifications(this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
      data => {
        // console.table(data.content);

        this.notifications = data ;
      }
    );}
    if(this.userType=='client'){
    this.agencyService.getClientNotifications(this.storageService.decrypt(localStorage.getItem('clientId'))).subscribe(
      data => {
        // console.table(data.content);

        this.notifications = data ;
      }
    );}
    if(this.userType=='admin'){
    this.agencyService.getAdminNotifications( ).subscribe(
      data => {
        // console.table(data.content);

        this.notifications = data ;
      }
    );}
  }

  patchBroadcastForm(){
    var sendToIds=[0];
    if(this.sendTo=='CLIENT'){
      sendToIds = this.sendToClients;
      this.sendToAll = this.broadcastForm.value.sendToAllClient;
    }else if(this.sendTo=='AGENCY'){
      sendToIds = this.sendToAgencies;
      this.sendToAll = this.broadcastForm.value.sendToAllAgency;
    }else if(this.sendTo=='WORKER'){
      sendToIds = this.sendToAgencies;
      this.sendToAll = this.broadcastForm.value.sendToAllWorker;
   }

   this.broadcastForm.patchValue({
      sendToType: this.sendTo,
      sendToIds: sendToIds,
      sendToAssCodes:this.sendToAssCodes,
      sendToAll: this.sendToAll
    });

    console.log(this.broadcastForm.value)
}

  openModal(modal){
    this.modalService.open(modal, {centered: true, size: 'lg'});
  }

  openDeleteModal(s, modal){
    this.selectedMessage = s;
    this.modalService.open(modal, {centered: true, size: 'lg'});
  }

  openModalClearPublishToAll(modal){
    this.broadcastForm.patchValue({
      sendToAllWorker: false,
      sendToAllAgency: false,
      sendToAllClient: false

    });
    this.modalService.open(modal, {centered: true, size: 'lg'});
  }

  resetSendToAssCodes(){    this.sendToAssCodes = [];}
  getCodes(){
    this.assignmentService.getPaginatedAssignmentCodes(this.page - 1, this.pageSize).subscribe(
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
      }
    );
  }
}
