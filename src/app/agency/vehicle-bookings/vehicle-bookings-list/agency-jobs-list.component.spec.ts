import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyJobsListComponent } from './agency-jobs-list.component';

describe('AgencyJobsListComponent', () => {
  let component: AgencyJobsListComponent;
  let fixture: ComponentFixture<AgencyJobsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AgencyJobsListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AgencyJobsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
