import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyShiftsListComponent } from './agency-shifts-list.component';

describe('AgencyShiftsListComponent', () => {
  let component: AgencyShiftsListComponent;
  let fixture: ComponentFixture<AgencyShiftsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AgencyShiftsListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AgencyShiftsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
