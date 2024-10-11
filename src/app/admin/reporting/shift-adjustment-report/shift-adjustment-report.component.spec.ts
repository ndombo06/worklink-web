import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShiftAdjustmentReportComponent } from './shift-adjustment-report.component';

describe('ShiftAdjustmentReportComponent', () => {
  let component: ShiftAdjustmentReportComponent;
  let fixture: ComponentFixture<ShiftAdjustmentReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ShiftAdjustmentReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ShiftAdjustmentReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
