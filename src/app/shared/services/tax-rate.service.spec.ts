import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TaxRateService, TaxRate } from './tax-rate.service';
import { environment } from 'src/environments/environment';

describe('TaxRateService', () => {
  let service: TaxRateService;
  let httpMock: HttpTestingController;
  let baseUrl: string;

  const mockTaxRate: TaxRate = {
    id: 1,
    name: 'Standard VAT',
    percentage: 15.00,
    description: 'Standard VAT rate',
    active: true,
    agencyId: 1,
    createdDate: '2024-01-01T00:00:00Z',
    lastModifiedDate: '2024-01-01T00:00:00Z'
  };

  const mockTaxRates: TaxRate[] = [
    mockTaxRate,
    {
      id: 2,
      name: 'Zero Rate',
      percentage: 0.00,
      description: 'Zero tax rate',
      active: true,
      agencyId: 1
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TaxRateService]
    });
    service = TestBed.inject(TaxRateService);
    httpMock = TestBed.inject(HttpTestingController);
    baseUrl = environment.API_url + environment.coreService + '/api/tax-rates';
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getTaxRatesByAgency', () => {
    it('should return tax rates for agency', () => {
      const agencyId = 1;

      service.getTaxRatesByAgency(agencyId).subscribe(taxRates => {
        expect(taxRates).toEqual(mockTaxRates);
        expect(taxRates.length).toBe(2);
      });

      const req = httpMock.expectOne(`${baseUrl}/agency/${agencyId}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockTaxRates);
    });

    it('should handle invalid agency ID', () => {
      service.getTaxRatesByAgency(0).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.message).toBe('Invalid agency ID');
        }
      });

      httpMock.expectNone(`${baseUrl}/agency/0`);
    });

    it('should handle HTTP error', () => {
      const agencyId = 1;

      service.getTaxRatesByAgency(agencyId).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.status).toBe(500);
        }
      });

      const req = httpMock.expectOne(`${baseUrl}/agency/${agencyId}`);
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('getActiveTaxRatesByAgency', () => {
    it('should return active tax rates for agency', () => {
      const agencyId = 1;
      const activeTaxRates = mockTaxRates.filter(rate => rate.active);

      service.getActiveTaxRatesByAgency(agencyId).subscribe(taxRates => {
        expect(taxRates).toEqual(activeTaxRates);
      });

      const req = httpMock.expectOne(`${baseUrl}/agency/${agencyId}/active`);
      expect(req.request.method).toBe('GET');
      req.flush(activeTaxRates);
    });
  });

  describe('getTaxRate', () => {
    it('should return specific tax rate', () => {
      const taxRateId = 1;

      service.getTaxRate(taxRateId).subscribe(taxRate => {
        expect(taxRate).toEqual(mockTaxRate);
      });

      const req = httpMock.expectOne(`${baseUrl}/${taxRateId}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockTaxRate);
    });

    it('should handle invalid tax rate ID', () => {
      service.getTaxRate(0).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.message).toBe('Invalid tax rate ID');
        }
      });

      httpMock.expectNone(`${baseUrl}/0`);
    });
  });

  describe('createTaxRate', () => {
    it('should create new tax rate', () => {
      const newTaxRate: TaxRate = {
        name: 'New Rate',
        percentage: 10.00,
        description: 'New tax rate',
        active: true,
        agencyId: 1
      };

      service.createTaxRate(newTaxRate).subscribe(taxRate => {
        expect(taxRate).toEqual({ ...newTaxRate, id: 3 });
      });

      const req = httpMock.expectOne(baseUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(newTaxRate);
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush({ ...newTaxRate, id: 3 });
    });

    it('should handle validation error', () => {
      const invalidTaxRate: TaxRate = {
        name: '',
        percentage: -5,
        active: true,
        agencyId: 1
      };

      service.createTaxRate(invalidTaxRate).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.message).toBe('Invalid tax rate data');
        }
      });

      httpMock.expectNone(baseUrl);
    });

    it('should handle HTTP conflict error', () => {
      const duplicateTaxRate: TaxRate = {
        name: 'Standard VAT',
        percentage: 15.00,
        active: true,
        agencyId: 1
      };

      service.createTaxRate(duplicateTaxRate).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.status).toBe(409);
          expect(error.message).toContain('Conflict');
        }
      });

      const req = httpMock.expectOne(baseUrl);
      req.flush({ message: 'Tax rate already exists' }, { status: 409, statusText: 'Conflict' });
    });
  });

  describe('updateTaxRate', () => {
    it('should update existing tax rate', () => {
      const updatedTaxRate = { ...mockTaxRate, percentage: 20.00 };

      service.updateTaxRate(1, updatedTaxRate).subscribe(taxRate => {
        expect(taxRate.percentage).toBe(20.00);
      });

      const req = httpMock.expectOne(`${baseUrl}/1`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updatedTaxRate);
      req.flush(updatedTaxRate);
    });

    it('should handle invalid tax rate ID', () => {
      service.updateTaxRate(0, mockTaxRate).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.message).toBe('Invalid tax rate ID');
        }
      });

      httpMock.expectNone(`${baseUrl}/0`);
    });
  });

  describe('activateTaxRate', () => {
    it('should activate tax rate', () => {
      service.activateTaxRate(1).subscribe(() => {
        // Success
      });

      const req = httpMock.expectOne(`${baseUrl}/1/activate`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual({});
      req.flush({});
    });
  });

  describe('deactivateTaxRate', () => {
    it('should deactivate tax rate', () => {
      service.deactivateTaxRate(1).subscribe(() => {
        // Success
      });

      const req = httpMock.expectOne(`${baseUrl}/1/deactivate`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual({});
      req.flush({});
    });
  });

  describe('deleteTaxRate', () => {
    it('should delete tax rate', () => {
      service.deleteTaxRate(1).subscribe(() => {
        // Success
      });

      const req = httpMock.expectOne(`${baseUrl}/1`);
      expect(req.request.method).toBe('DELETE');
      req.flush({});
    });

    it('should handle delete conflict', () => {
      service.deleteTaxRate(1).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.status).toBe(409);
        }
      });

      const req = httpMock.expectOne(`${baseUrl}/1`);
      req.flush({ message: 'Tax rate is in use' }, { status: 409, statusText: 'Conflict' });
    });
  });

  describe('checkTaxRateNameExists', () => {
    it('should check if name exists', () => {
      const agencyId = 1;
      const name = 'Standard VAT';

      service.checkTaxRateNameExists(agencyId, name).subscribe(exists => {
        expect(exists).toBe(true);
      });

      const req = httpMock.expectOne(`${baseUrl}/agency/${agencyId}`);
      req.flush(mockTaxRates);
    });

    it('should exclude specific ID when checking', () => {
      const agencyId = 1;
      const name = 'Standard VAT';
      const excludeId = 1;

      service.checkTaxRateNameExists(agencyId, name, excludeId).subscribe(exists => {
        expect(exists).toBe(false); // Should exclude the tax rate with ID 1
      });

      const req = httpMock.expectOne(`${baseUrl}/agency/${agencyId}`);
      req.flush(mockTaxRates);
    });
  });

  describe('getTaxRateByName', () => {
    it('should return tax rate by name', () => {
      const agencyId = 1;
      const name = 'Standard VAT';

      service.getTaxRateByName(agencyId, name).subscribe(taxRate => {
        expect(taxRate).toEqual(mockTaxRate);
      });

      const req = httpMock.expectOne(`${baseUrl}/agency/${agencyId}`);
      req.flush(mockTaxRates);
    });

    it('should return null if not found', () => {
      const agencyId = 1;
      const name = 'Non-existent Rate';

      service.getTaxRateByName(agencyId, name).subscribe(taxRate => {
        expect(taxRate).toBeNull();
      });

      const req = httpMock.expectOne(`${baseUrl}/agency/${agencyId}`);
      req.flush(mockTaxRates);
    });
  });

  describe('error handling', () => {
    it('should handle network error', () => {
      service.getTaxRatesByAgency(1).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.message).toBe('Network error - please check your connection');
        }
      });

      const req = httpMock.expectOne(`${baseUrl}/agency/1`);
      req.error(new ErrorEvent('Network error'), { status: 0 });
    });

    it('should handle 404 error', () => {
      service.getTaxRate(999).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.message).toBe('Tax rate not found');
        }
      });

      const req = httpMock.expectOne(`${baseUrl}/999`);
      req.flush('Not Found', { status: 404, statusText: 'Not Found' });
    });

    it('should handle 500 error', () => {
      service.getTaxRatesByAgency(1).subscribe({
        next: () => fail('should have failed'),
        error: (error) => {
          expect(error.message).toBe('Internal server error - please try again later');
        }
      });

      const req = httpMock.expectOne(`${baseUrl}/agency/1`);
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });
    });
  });
});

// Additional test for the TaxRateModalComponent
describe('TaxRateModalComponent Integration', () => {
  // These tests would be in a separate file: tax-rate-modal.component.spec.ts
  // but included here for completeness of the testing suite
});
