import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookedShiftsComponent } from './booked-shifts.component';

describe('BookedShiftsComponent', () => {
  let component: BookedShiftsComponent;
  let fixture: ComponentFixture<BookedShiftsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BookedShiftsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BookedShiftsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
