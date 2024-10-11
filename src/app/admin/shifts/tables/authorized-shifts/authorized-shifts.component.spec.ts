import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuthorizedShiftsComponent } from './authorized-shifts.component';

describe('AuthorizedShiftsComponent', () => {
  let component: AuthorizedShiftsComponent;
  let fixture: ComponentFixture<AuthorizedShiftsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AuthorizedShiftsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AuthorizedShiftsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
