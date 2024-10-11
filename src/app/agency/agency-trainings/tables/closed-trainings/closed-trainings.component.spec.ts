import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClosedTrainingsComponent } from './closed-trainings.component';

describe('ClosedTrainingsComponent', () => {
  let component: ClosedTrainingsComponent;
  let fixture: ComponentFixture<ClosedTrainingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ClosedTrainingsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ClosedTrainingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
