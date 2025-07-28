import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { of, throwError } from 'rxjs';

import { TaxRateModalComponent } from './tax-rate-modal.component';
import { TaxRateService, TaxRate } from 'src/app/shared/services/tax-rate.service';

describe('TaxRateModalComponent', () => {
  let component: TaxRateModalComponent;
  let fixture: ComponentFixture<TaxRateModalComponent>;
  let mockTaxRateService: jasmine.SpyObj<TaxRateService>;
  let mockToastrService: jasmine.SpyObj<ToastrService>;
  let mockActiveModal: jasmine.SpyObj<NgbActiveModal>;

  const mockTaxRate: TaxRate = {
    id: 1,
    name: 'Standard VAT',
    percentage: 15.00,
    description: 'Standard VAT rate',
    active: true,
    agencyId: 1
  };

  beforeEach(async () => {
    const taxRateServiceSpy = jasmine.createSpyObj('TaxRateService', ['createTaxRate', 'updateTaxRate']);
    const toastrServiceSpy = jasmine.createSpyObj('ToastrService', ['success', 'error']);
    const activeModalSpy = jasmine.createSpyObj('NgbActiveModal', ['close', 'dismiss']);

    await TestBed.configureTestingModule({
      declarations: [TaxRateModalComponent],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: TaxRateService, useValue: taxRateServiceSpy },
        { provide: ToastrService, useValue: toastrServiceSpy },
        { provide: NgbActiveModal, useValue: activeModalSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TaxRateModalComponent);
    component = fixture.componentInstance;
    mockTaxRateService = TestBed.inject(TaxRateService) as jasmine.SpyObj<TaxRateService>;
    mockToastrService = TestBed.inject(ToastrService) as jasmine.SpyObj<ToastrService>;
    mockActiveModal = TestBed.inject(NgbActiveModal) as jasmine.SpyObj<NgbActiveModal>;

    component.agencyId = 1;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should initialize form for new tax rate', () => {
      component.taxRate = null;
      component.ngOnInit();

      expect(component.isEditMode).toBeFalse();
      expect(component.taxRateForm.get('name')?.value).toBe('');
      expect(component.taxRateForm.get('percentage')?.value).toBe('');
      expect(component.taxRateForm.get('active')?.value).toBe(true);
    });

    it('should initialize form for editing existing tax rate', () => {
      component.taxRate = mockTaxRate;
      component.ngOnInit();

      expect(component.isEditMode).toBeTrue();
      expect(component.taxRateForm.get('name')?.value).toBe('Standard VAT');
      expect(component.taxRateForm.get('percentage')?.value).toBe(15.00);
      expect(component.taxRateForm.get('description')?.value).toBe('Standard VAT rate');
      expect(component.taxRateForm.get('active')?.value).toBe(true);
    });
  });

  describe('form validation', () => {
    beforeEach(() => {
      component.ngOnInit();
    });

    it('should validate required name field', () => {
      const nameControl = component.taxRateForm.get('name');
      nameControl?.setValue('');
      nameControl?.markAsTouched();

      expect(component.isFieldInvalid('name')).toBeTrue();
      expect(component.getFieldError('name')).toBe('Tax rate name is required');
    });

    it('should validate name minimum length', () => {
      const nameControl = component.taxRateForm.get('name');
      nameControl?.setValue('A');
      nameControl?.markAsTouched();

      expect(component.isFieldInvalid('name')).toBeTrue();
      expect(component.getFieldError('name')).toBe('Tax rate name must be at least 2 characters');
    });

    it('should validate name maximum length', () => {
      const nameControl = component.taxRateForm.get('name');
      nameControl?.setValue('A'.repeat(51));
      nameControl?.markAsTouched();

      expect(component.isFieldInvalid('name')).toBeTrue();
      expect(component.getFieldError('name')).toBe('Tax rate name cannot exceed 50 characters');
    });

    it('should validate required percentage field', () => {
      const percentageControl = component.taxRateForm.get('percentage');
      percentageControl?.setValue('');
      percentageControl?.markAsTouched();

      expect(component.isFieldInvalid('percentage')).toBeTrue();
      expect(component.getFieldError('percentage')).toBe('Tax percentage is required');
    });

    it('should validate percentage minimum value', () => {
      const percentageControl = component.taxRateForm.get('percentage');
      percentageControl?.setValue(-1);
      percentageControl?.markAsTouched();

      expect(component.isFieldInvalid('percentage')).toBeTrue();
      expect(component.getFieldError('percentage')).toBe('Tax percentage must be at least 0');
    });

    it('should validate percentage maximum value', () => {
      const percentageControl = component.taxRateForm.get('percentage');
      percentageControl?.setValue(101);
      percentageControl?.markAsTouched();

      expect(component.isFieldInvalid('percentage')).toBeTrue();
      expect(component.getFieldError('percentage')).toBe('Tax percentage cannot exceed 100');
    });

    it('should validate description maximum length', () => {
      const descriptionControl = component.taxRateForm.get('description');
      descriptionControl?.setValue('A'.repeat(256));
      descriptionControl?.markAsTouched();

      expect(component.isFieldInvalid('description')).toBeTrue();
      expect(component.getFieldError('description')).toBe('Description cannot exceed 255 characters');
    });
  });

  describe('onSubmit', () => {
    beforeEach(() => {
      component.ngOnInit();
    });

    it('should not submit if form is invalid', () => {
      component.taxRateForm.get('name')?.setValue('');
      component.onSubmit();

      expect(mockTaxRateService.createTaxRate).not.toHaveBeenCalled();
      expect(mockTaxRateService.updateTaxRate).not.toHaveBeenCalled();
    });

    it('should create new tax rate successfully', () => {
      const newTaxRate = { ...mockTaxRate, id: undefined };
      mockTaxRateService.createTaxRate.and.returnValue(of(mockTaxRate));

      component.taxRateForm.patchValue({
        name: 'Standard VAT',
        percentage: 15.00,
        description: 'Standard VAT rate',
        active: true
      });

      component.onSubmit();

      expect(component.loading).toBeFalse();
      expect(mockTaxRateService.createTaxRate).toHaveBeenCalledWith(jasmine.objectContaining({
        name: 'Standard VAT',
        percentage: 15.00,
        description: 'Standard VAT rate',
        active: true,
        agencyId: 1
      }));
      expect(mockToastrService.success).toHaveBeenCalledWith('Tax rate created successfully');
      expect(mockActiveModal.close).toHaveBeenCalledWith(mockTaxRate);
    });

    it('should update existing tax rate successfully', () => {
      component.taxRate = mockTaxRate;
      component.isEditMode = true;
      mockTaxRateService.updateTaxRate.and.returnValue(of(mockTaxRate));

      component.taxRateForm.patchValue({
        name: 'Updated VAT',
        percentage: 20.00,
        description: 'Updated VAT rate',
        active: true
      });

      component.onSubmit();

      expect(component.loading).toBeFalse();
      expect(mockTaxRateService.updateTaxRate).toHaveBeenCalledWith(1, jasmine.objectContaining({
        name: 'Updated VAT',
        percentage: 20.00,
        description: 'Updated VAT rate',
        active: true,
        agencyId: 1,
        id: 1
      }));
      expect(mockToastrService.success).toHaveBeenCalledWith('Tax rate updated successfully');
      expect(mockActiveModal.close).toHaveBeenCalledWith(mockTaxRate);
    });

    it('should handle create error', () => {
      const error = { status: 409, error: { message: 'Tax rate already exists' } };
      mockTaxRateService.createTaxRate.and.returnValue(throwError(() => error));

      component.taxRateForm.patchValue({
        name: 'Standard VAT',
        percentage: 15.00,
        active: true
      });

      component.onSubmit();

      expect(component.loading).toBeFalse();
      expect(mockToastrService.error).toHaveBeenCalledWith('Tax rate already exists');
    });

    it('should handle network error', () => {
      const error = { status: 0 };
      mockTaxRateService.createTaxRate.and.returnValue(throwError(() => error));

      component.taxRateForm.patchValue({
        name: 'Standard VAT',
        percentage: 15.00,
        active: true
      });

      component.onSubmit();

      expect(component.loading).toBeFalse();
      expect(mockToastrService.error).toHaveBeenCalledWith('Network connection failure');
    });

    it('should handle validation error', () => {
      const error = { status: 400 };
      mockTaxRateService.createTaxRate.and.returnValue(throwError(() => error));

      component.taxRateForm.patchValue({
        name: 'Standard VAT',
        percentage: 15.00,
        active: true
      });

      component.onSubmit();

      expect(component.loading).toBeFalse();
      expect(mockToastrService.error).toHaveBeenCalledWith('Invalid data provided');
    });

    it('should handle server error', () => {
      const error = { status: 500 };
      mockTaxRateService.createTaxRate.and.returnValue(throwError(() => error));

      component.taxRateForm.patchValue({
        name: 'Standard VAT',
        percentage: 15.00,
        active: true
      });

      component.onSubmit();

      expect(component.loading).toBeFalse();
      expect(mockToastrService.error).toHaveBeenCalledWith('Internal server error');
    });
  });

  describe('onCancel', () => {
    it('should dismiss modal', () => {
      component.onCancel();
      expect(mockActiveModal.dismiss).toHaveBeenCalled();
    });
  });

  describe('helper methods', () => {
    beforeEach(() => {
      component.ngOnInit();
    });

    it('should check if field is invalid', () => {
      const nameControl = component.taxRateForm.get('name');
      nameControl?.setValue('');
      nameControl?.markAsTouched();

      expect(component.isFieldInvalid('name')).toBeTrue();
    });

    it('should return false for valid field', () => {
      const nameControl = component.taxRateForm.get('name');
      nameControl?.setValue('Valid Name');
      nameControl?.markAsTouched();

      expect(component.isFieldInvalid('name')).toBeFalse();
    });

    it('should get field display name', () => {
      expect(component['getFieldDisplayName']('name')).toBe('Tax rate name');
      expect(component['getFieldDisplayName']('percentage')).toBe('Tax percentage');
      expect(component['getFieldDisplayName']('description')).toBe('Description');
      expect(component['getFieldDisplayName']('unknown')).toBe('unknown');
    });
  });
});
