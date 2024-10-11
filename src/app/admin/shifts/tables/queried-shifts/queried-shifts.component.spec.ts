import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QueriedShiftsComponent } from './queried-shifts.component';

describe('QueriedShiftsComponent', () => {
  let component: QueriedShiftsComponent;
  let fixture: ComponentFixture<QueriedShiftsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ QueriedShiftsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(QueriedShiftsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
