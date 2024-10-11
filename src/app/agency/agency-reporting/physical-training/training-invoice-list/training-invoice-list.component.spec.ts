import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TrainingInvoiceListComponent } from './training-invoice-list.component';


describe('AgencyTrainingsListComponent', () => {
  let component: TrainingInvoiceListComponent;
  let fixture: ComponentFixture<TrainingInvoiceListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TrainingInvoiceListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TrainingInvoiceListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
