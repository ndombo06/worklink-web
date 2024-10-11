import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppliedTrainingsComponent } from './applied-trainings.component';

describe('AppliedTrainingsComponent', () => {
  let component: AppliedTrainingsComponent;
  let fixture: ComponentFixture<AppliedTrainingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AppliedTrainingsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AppliedTrainingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
