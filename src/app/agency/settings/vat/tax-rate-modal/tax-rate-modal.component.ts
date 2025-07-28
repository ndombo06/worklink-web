import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { TaxRateService, TaxRate } from 'src/app/shared/services/tax-rate.service';

@Component({
  selector: 'app-tax-rate-modal',
  templateUrl: './tax-rate-modal.component.html',
  styleUrls: ['./tax-rate-modal.component.css'],
  standalone: false
})
export class TaxRateModalComponent implements OnInit {

  @Input() taxRate: TaxRate | null = null;
  @Input() agencyId: number;
  @Output() taxRateUpdated = new EventEmitter<void>();

  taxRateForm: UntypedFormGroup;
  loading: boolean = false;
  isEditMode: boolean = false;

  constructor(
    private fb: UntypedFormBuilder,
    private taxRateService: TaxRateService,
    private toast: ToastrService,
    public activeModal: NgbActiveModal
  ) { }

  ngOnInit(): void {
    this.isEditMode = !!this.taxRate;
    this.initializeForm();
  }

  private initializeForm(): void {
    this.taxRateForm = this.fb.group({
      name: [this.taxRate?.name || '', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      percentage: [this.taxRate?.percentage || '', [Validators.required, Validators.min(0), Validators.max(100)]],
      description: [this.taxRate?.description || '', [Validators.maxLength(255)]],
      active: [this.taxRate?.active !== undefined ? this.taxRate.active : true]
    });
  }

  onSubmit(): void {
    if (this.taxRateForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.loading = true;
    const formValue = this.taxRateForm.value;
    
    const taxRateData: TaxRate = {
      ...formValue,
      agencyId: this.agencyId,
      id: this.taxRate?.id
    };

    const operation = this.isEditMode 
      ? this.taxRateService.updateTaxRate(this.taxRate!.id!, taxRateData)
      : this.taxRateService.createTaxRate(taxRateData);

    operation.subscribe({
      next: (response) => {
        this.loading = false;
        const action = this.isEditMode ? 'updated' : 'created';
        this.toast.success(`Tax rate ${action} successfully`);
        this.taxRateUpdated.emit();
        this.activeModal.close(response);
      },
      error: (error) => {
        this.loading = false;
        console.error('Error saving tax rate:', error);
        
        if (error.status === 0) {
          this.toast.error('Network connection failure');
        } else if (error.error?.message) {
          this.toast.error(error.error.message);
        } else if (error.status === 400) {
          this.toast.error('Invalid data provided');
        } else if (error.status === 409) {
          this.toast.error('A tax rate with this name already exists');
        } else if (error.status === 500) {
          this.toast.error('Internal server error');
        } else {
          this.toast.error('Failed to save tax rate');
        }
      }
    });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.taxRateForm.controls).forEach(key => {
      const control = this.taxRateForm.get(key);
      control?.markAsTouched();
    });
  }

  onCancel(): void {
    this.activeModal.dismiss();
  }

  // Helper methods for template
  isFieldInvalid(fieldName: string): boolean {
    const field = this.taxRateForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.taxRateForm.get(fieldName);
    if (field && field.errors && (field.dirty || field.touched)) {
      if (field.errors['required']) {
        return `${this.getFieldDisplayName(fieldName)} is required`;
      }
      if (field.errors['minlength']) {
        return `${this.getFieldDisplayName(fieldName)} must be at least ${field.errors['minlength'].requiredLength} characters`;
      }
      if (field.errors['maxlength']) {
        return `${this.getFieldDisplayName(fieldName)} cannot exceed ${field.errors['maxlength'].requiredLength} characters`;
      }
      if (field.errors['min']) {
        return `${this.getFieldDisplayName(fieldName)} must be at least ${field.errors['min'].min}`;
      }
      if (field.errors['max']) {
        return `${this.getFieldDisplayName(fieldName)} cannot exceed ${field.errors['max'].max}`;
      }
    }
    return '';
  }

  private getFieldDisplayName(fieldName: string): string {
    const displayNames: { [key: string]: string } = {
      'name': 'Tax rate name',
      'percentage': 'Tax percentage',
      'description': 'Description'
    };
    return displayNames[fieldName] || fieldName;
  }
}
