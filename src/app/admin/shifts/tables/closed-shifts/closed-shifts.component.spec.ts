import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClosedShiftsComponent } from './closed-shifts.component';

describe('ClosedShiftsComponent', () => {
  let component: ClosedShiftsComponent;
  let fixture: ComponentFixture<ClosedShiftsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ClosedShiftsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ClosedShiftsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
