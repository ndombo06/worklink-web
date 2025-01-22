import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
} from '@angular/core';
import {
  ControlContainer,
  FormGroup,
  UntypedFormBuilder,
  UntypedFormGroup,
} from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { AuthService } from 'src/app/shared/services/auth.service';
import { ShiftService } from 'src/app/shared/services/shift.service';
import { StorageService } from 'src/app/shared/services/storage.service';
import { TransportService } from 'src/app/shared/services/transport.service';

@Component({
  selector: 'app-about-vehicle-tab',
  templateUrl: './about-vehicle-tab.component.html',
  standalone: false,
})
export class AboutVehicleTabComponent implements OnChanges {
  @Input('form') form: UntypedFormGroup;
  @Input() vehicleForm: FormGroup; // Receive vehicleForm as input
  @Input('job') job: any;
  @Input('tabindex') tabindex: string; // Ensure tabindex is initialized
  @Output() formO = new EventEmitter<UntypedFormGroup>();
  @Output() tabindexO = new EventEmitter<string>();
  userType: any;
  private editableFields = [
    'airConditioning',
    'engineNumber',
    'engineSize',
    'trackerId',
    'contactPerson',
    'contactPhone',
    'locationId',
    'contactAddress',
  ];
  page = 1;
  pageSize = 20;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;
  locations: any;

  constructor(
    private toast: ToastrService,
    private transportService: TransportService,
    private storageService: StorageService,
    private agencyService: AgencyService,
    private fb: UntypedFormBuilder,
    private shiftsService: ShiftService,
    private router: Router,
    private authService: AuthService,
    private modalService: NgbModal
  ) {
    this.userType = authService.getUserType();
    this.getLocations();
  }

  ngOnChanges(): void {
    this.disableForm();
    console.log(this.form.value);
  }

  enableEdit() {
    if (this.job.status === 'AWAITING' || this.job.status === 'REJECTED') {
      // Enable all fields
      this.form.enable();
    } else if (['AVAILABLE', 'EDITED', 'DISABLED'].includes(this.job.status)) {
      // First disable all
      this.form.disable();
      // Then enable only specific fields
      this.editableFields.forEach((field) => {
        const control = this.form.get(field);
        if (control) {
          control.enable();
        }
      });
    }
  }

  disableForm() {
    this.form.disable();
  }

  ngOnInit(): void {}

  nextTab() {
    console.log(this.tabindex);
    this.tabindex = 'docs';
    // ++this.tabindex;
    // if(this.tabindex > 4) this.tabindex = 4;
    this.tabindexO.emit(this.tabindex);
    this.formO.emit(this.form);
    // console.log();
  }

  prevTab() {
    // --this.tabindex;
    // if(this.tabindex < 1) this.tabindex = 1;
    // this.tabindexO.emit(this.tabindex);
    // this.formO.emit(this.form);
  }

  getLocations() {
    this.shiftsService
      .getPaginatedShiftLocations(this.page - 1, 1000)
      .subscribe((data) => {
        this.locations = data.content;
        console.log(this.locations);
      });
  }

  updateVehicle() {
    this.form.patchValue({
      agency: { id: this.form.value.agency.id },
      location: { id: this.form.value.locationId },
    });
    this.transportService.updateVehicle(this.form.value).subscribe((data) => {
      this.toast.success('Info updated');
      this.disableForm();
      this.tabindexO.emit(this.tabindex);
      this.formO.emit(this.form);
    });
  }

  goBack() {
    this.prevTab();
  }

  goNext() {
    this.nextTab();
  }
}
