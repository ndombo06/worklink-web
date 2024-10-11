import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AwaitingShiftsComponent } from './awaiting-shifts.component';

describe('AwaitingShiftsComponent', () => {
  let component: AwaitingShiftsComponent;
  let fixture: ComponentFixture<AwaitingShiftsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AwaitingShiftsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AwaitingShiftsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
