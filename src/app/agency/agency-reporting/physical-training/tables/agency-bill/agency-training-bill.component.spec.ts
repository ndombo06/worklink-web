import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyTrainingBillComponent } from './agency-bill.component';

describe('AgencyTrainingBillComponent', () => {
  let component: AgencyTrainingBillComponent;
  let fixture: ComponentFixture<AgencyTrainingBillComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AgencyTrainingBillComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AgencyTrainingBillComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
