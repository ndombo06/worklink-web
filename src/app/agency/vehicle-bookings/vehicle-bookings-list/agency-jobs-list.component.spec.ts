import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VehicleBookingsListComponent } from './agency-jobs-list.component';

describe('AgencyJobsListComponent', () => {
  let component: VehicleBookingsListComponent;
  let fixture: ComponentFixture<VehicleBookingsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VehicleBookingsListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(VehicleBookingsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
