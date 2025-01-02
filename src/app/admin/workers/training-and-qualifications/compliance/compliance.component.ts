import { AuthService } from '../../../../shared/services/auth.service';
import { ServicesService } from '../../../../shared/services/services.service';
import { AssignmentCodeService } from '../../../../shared/services/assignment-code.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { TrainingService } from 'src/app/shared/services/training.service';
import { format } from 'path';

@Component({
    selector: 'app-compliances',
    templateUrl: './compliance.component.html',
    styleUrls: ['./compliance.component.css'],
    standalone: false
})
export class CompliancesComponent implements OnInit {
  selectedTab: any = 'compliances';
  assCodes: any;
  compliances: any;
  services: any;
  selectedCode: any;

  addForm: UntypedFormGroup;
  editForm: UntypedFormGroup;

  userType: string;

  page = 1;
  pageSize = 20;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

  constructor(
    private toast: ToastrService,
    private modalService: NgbModal,
    private fb: UntypedFormBuilder,
    private assignmentService: AssignmentCodeService,
    private complianceService: TrainingService,
    private servicesService: ServicesService,
    private authService: AuthService
  ) {
    this.userType = authService.getUserType();
  }

  ngOnInit(): void {
    this.getCompliances();

    this.addForm = this.fb.group({
      name: ['', Validators.required],
      code: ['', Validators.required],
      serviceId: [1],
    });

    this.editForm = this.fb.group({
      id: 0
    });

    this.getServices();
  }

  handlePageChange(event) {

    if(event == 'next'){
      this.page += 1;
    }
    else if(event == 'prev' && this.page != 1){
      this.page -= 1;
    }

    this.getCompliances();
  }

  getCompliances(){
      //this.assignmentService.getPaginatedAssignmentCodes(this.page - 1, this.pageSize).subscribe(
      this.complianceService.getPaginatedCompliance(this.page - 1, this.pageSize).subscribe(
      data => {
        // console.table(data.content);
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

          this.compliances = array;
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

          this.compliances = data;
        }
      }
    );
  }

  getServices(){
    this.servicesService.getPaginatedServices(0, 100).subscribe(
      data => {
        // console.table(data.content);
        this.services = data.content;
      }
    );
  }

  openModal(modal){
    this.modalService.open(modal, {centered: true, size: 'lg'});
  }

  deleteCode(){

    if(this.selectedCode.id){
      this.complianceService.deleteCompliance(this.selectedCode.id).subscribe(
        resp => {
          // console.table(resp);
          this.modalService.dismissAll();
          this.getCompliances();
          this.toast.success('Compliance Deleted Successfully');
        }
      );
    }
    else{
      this.toast.warning('Missing Required Info');
    }
  }

  newCode(form: UntypedFormGroup){
    // console.table(form.value);
    form.value.serviceId = 1;

    if(form.valid){
      this.complianceService.createCompliance(form.value).subscribe(
        resp => {
          // console.table(resp);
          this.modalService.dismissAll();
          form.reset();
          form.value.serviceId = 1;
          this.getCompliances();
          this.toast.success('Compliance Added Successfully');
        },
        err => {

          if(err.status == 0){
            this.toast.error('Network Connection Failure');
          }
          else if(err.error?.message){
            if(err.status == 409){
              this.toast.error('This compliance code is already in use. Please try changing the compliance code and name.')
            }
            else{
              this.toast.error(err.error.message);
            }
          }else if(err.status == 500){
            this.toast.error('Internal Server Error')
          }

        }
      );
    }
    else{
      this.toast.warning('Missing Required Info');
    }
  }

  updateCode(form: UntypedFormGroup){
    // console.table(form.value);

    if(form.valid){
      this.complianceService.updateCompliance(form.value).subscribe(
        resp => {
          // console.table(resp);
          this.modalService.dismissAll();
          this.getCompliances();
          this.toast.success('Compliance Updated Successfully');
        }
      );
    }
    else{
      this.toast.warning('Missing Required Info');
    }
  }

  loadCode(ref, modal, edit){
    if(ref){
      this.compliances.forEach(r => {
        if(r.id == ref){
          this.selectedCode = r;
        }
      });

      // {
      //   "description": "string",
      //   "service": "string"
      // }

      if(edit && this.selectedCode){
        this.editForm = this.fb.group({
          complianceId: [this.selectedCode.id, Validators.required],
          name: [this.selectedCode.name, Validators.required],
          code: [this.selectedCode.code, Validators.required],
          serviceId: [1],
        });
      }
    }

    if(modal){
      this.openModal(modal);
    }
  }

  getServiceId(ref){
    let sid;
    if(ref){
      this.services.forEach(r => {
        if(r.name == ref){
          sid = r.id;
        }
      });
    }

    return sid;
  }

  selectTab(ref) {
    if(ref){
      this.selectedTab = ref;
    }
  }

}
