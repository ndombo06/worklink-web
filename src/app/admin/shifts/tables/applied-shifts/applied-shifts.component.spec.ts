import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppliedShiftsComponent } from './applied-shifts.component';

describe('AppliedShiftsComponent', () => {
  let component: AppliedShiftsComponent;
  let fixture: ComponentFixture<AppliedShiftsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AppliedShiftsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AppliedShiftsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
