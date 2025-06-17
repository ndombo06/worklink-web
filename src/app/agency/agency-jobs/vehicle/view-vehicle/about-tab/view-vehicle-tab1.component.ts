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
  @Input() locations;
  userType: any;
  private editableFields = [
    'id',
    'airConditioning',
    'trackerId',
    'contactPerson',
    'contactPhone',
    'locationIds',
    'contactAddress',
    'agency',
    'mileage',
    'location',
    'description',
  ];
  page = 1;
  pageSize = 20;
  totalItems = 0;
  showin = 0;
  first: boolean;
  last: boolean;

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
  }

  ngOnChanges(): void {
    this.disableForm();
    console.log('Vehicle: ', this.job);
  }

  enableEdit() {
    if (this.job.status === 'AWAITING' || this.job.status === 'REJECTED' || this.userType =='admin') {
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

  nextTab() {
    this.tabindex = 'docs';
    // ++this.tabindex;
    // if(this.tabindex > 4) this.tabindex = 4;
    this.tabindexO.emit(this.tabindex);
    this.formO.emit(this.form);
  }

  prevTab() {
    // --this.tabindex;
    // if(this.tabindex < 1) this.tabindex = 1;
    // this.tabindexO.emit(this.tabindex);
    // this.formO.emit(this.form);
  }

  updateVehicle() {
    // Ensure agency ID is properly set
    this.form.patchValue({
      agency: { id: this.form.value.agency.id }
    });

    this.transportService.updateVehicle(this.form.value).subscribe({
      next: (data) => {
        this.toast.success('Info updated');
        this.disableForm();
        this.tabindexO.emit(this.tabindex);
        this.formO.emit(this.form);
      },
      error: (error) => {
        console.error('Vehicle update error:', error);

        // Handle specific validation errors
        if (error.status === 400 && error.error?.violations) {
          // Handle field-specific validation errors
          error.error.violations.forEach((violation: any) => {
            this.toast.error(`${violation.field}: ${violation.message}`);
          });
        } else if (error.status === 409 && error.error?.message) {
          // Handle business validation errors (like duplicate registration)
          this.toast.error(error.error.message);
        } else if (error.status === 500 && error.error?.message) {
          // Handle server errors with specific message
          this.toast.error(error.error.message);
        } else {
          // Generic error message
          this.toast.error('Failed to update vehicle. Please try again.');
        }
      }
    });
  }

  goBack() {
    this.prevTab();
  }

  goNext() {
    this.nextTab();
  }
}
