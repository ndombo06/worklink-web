import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyTrainingsListComponent } from './agency-trainings-list.component';

describe('AgencyTrainingsListComponent', () => {
  let component: AgencyTrainingsListComponent;
  let fixture: ComponentFixture<AgencyTrainingsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AgencyTrainingsListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AgencyTrainingsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
