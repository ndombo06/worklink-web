import { ChangeDetectorRef, Component, ElementRef, EventEmitter, Input, OnChanges, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormArray } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { VehicleBookingService } from 'src/app/shared/services/vehicle-booking.service';
import { Comment } from 'src/app/shared/services/types';
import { CommentService } from 'src/app/shared/services/comment.service';

@Component({
  selector: 'complete-modal',
  templateUrl: './complete.component.html',
  styleUrls: ['./complete.component.css'],
  standalone: false,
})
export class CompleteComponent implements OnInit, OnChanges {


  @Input() log: any = {}; // Booking log details
  @Output() updated = new EventEmitter<boolean>();
  @ViewChild('signatureCanvas') signatureCanvasRef!: ElementRef<HTMLCanvasElement>;

  returnForm: FormGroup;
  vehicleForm: FormGroup;
  isSliderDisabled = false; // Default state: editable



  constructor(
    private fb: FormBuilder,

  ) {}

  ngOnInit(): void {

    if (!this.returnForm) {
      console.log('Form is not initialized!');
    }
    console.log("Log Data:",this.log);
    if (this.log && this.log.status === 'COMPLETE') {
      this.isSliderDisabled = true; // Disable the slider
    }

    this.vehicleForm = this.fb.group({
      fuelOut: [0, [Validators.required, Validators.min(0)]],
      id: [null, Validators.required],
      mileageOut: [null, [Validators.required, Validators.min(0)]],
      signatureOut: ['', Validators.required],
      damageInfoOut: this.fb.array([]),
      acknowledgeTerms: [false, Validators.requiredTrue],
    });

    this.returnForm = this.fb.group({
      fuelIn: [0, [Validators.required, Validators.min(0)]],
      id: [null, Validators.required],
      mileageIn: [null, [Validators.required, Validators.min(0)]],
      signatureIn: ['', Validators.required],
      damageInfoIn: this.fb.array([]),
      acknowledgeTerms: [false, Validators.requiredTrue],
    });

  }

  ngOnChanges(): void {
    if (this.log && this.log.id && this.returnForm) {
      // Patch the form with the values from log
      this.returnForm.patchValue({
        id: this.log.id,
        fuelIn: this.log.fuelIn || 0,
        damageInfoIn: this.log.damageInfoIn,
        mileageIn: this.log.mileageIn || 0,
        signatureIn: this.log.signatureIn || '',
      });

      console.log('Form patched with log data:', this.returnForm.value);
    }

    if (this.log && this.log.id && this.vehicleForm)  {
      this.vehicleForm.patchValue({
        fuelOut: this.log.fuelOut,
        id: this.log.id,
        mileageOut: this.log.mileageOut,
        signatureOut: this.log.signatureOut,
        damageInfoOut: this.log.damageInfoOut,
        acknowledgeTerms: [true, Validators.requiredTrue],
      });

      console.log('Form patched with log data:', this.vehicleForm.value);

    }
  }


  handleSubmit() {
    throw new Error('Method not implemented.');
    }


}
