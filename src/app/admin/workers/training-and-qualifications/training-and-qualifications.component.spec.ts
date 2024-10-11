import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrainingAndQualificationsComponent } from './training-and-qualifications.component';

describe('TrainingAndQualificationsComponent', () => {
  let component: TrainingAndQualificationsComponent;
  let fixture: ComponentFixture<TrainingAndQualificationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TrainingAndQualificationsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TrainingAndQualificationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
