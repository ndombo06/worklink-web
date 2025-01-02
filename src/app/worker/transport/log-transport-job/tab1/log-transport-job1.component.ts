import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { TransportService } from 'src/app/shared/services/transport.service';
import { UsersService } from 'src/app/shared/services/users.service';

@Component({
    selector: 'app-log-transport-tab1',
    templateUrl: './log-transport-job1.component.html',
    standalone: false
})
export class LogTransportJob1Component implements OnInit {

  @Input('form') form:UntypedFormGroup;
  @Input('job') job:any;
  @Input('tabindex') tabindex:number;
  @Output() formO = new EventEmitter<UntypedFormGroup>();
  @Output() tabindexO = new EventEmitter<number>();

  constructor(
    private toast: ToastrService,
    private transporService: TransportService,
    private storageService: StorageService,
    private agencyService: AgencyService,
    private fb: UntypedFormBuilder,
    private router: Router,
    private modalService: NgbModal
  ) { }

  ngOnInit(): void {}

  nextTab(){
    ++this.tabindex
    if(this.tabindex>4)this.tabindex =4;
    this.tabindexO.emit(this.tabindex);
    this.formO.emit(this.form);
  }

  prevTab(){
    --this.tabindex;
    if(this.tabindex<1)this.tabindex =1;
    this.tabindexO.emit(this.tabindex);
    this.formO.emit(this.form);
  }

  updateMileage() {
    this.transporService.updateMileage(this.form.value).subscribe(
      data => {
        this.form.patchValue({
          id:data.id
        });
        this.toast.success("Info updated");
      }
    );
   }

}
