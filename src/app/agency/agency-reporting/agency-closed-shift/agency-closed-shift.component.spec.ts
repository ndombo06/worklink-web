import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyClosedShiftComponent } from './agency-closed-shift.component';

describe('AgencyShiftsListComponent', () => {
  let component: AgencyClosedShiftComponent;
  let fixture: ComponentFixture<AgencyClosedShiftComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AgencyClosedShiftComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AgencyClosedShiftComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
