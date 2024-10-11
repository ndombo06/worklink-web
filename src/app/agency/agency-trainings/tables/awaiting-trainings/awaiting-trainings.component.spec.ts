import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AwaitingTrainingsComponent } from './awaiting-trainings.component';

describe('AwaitingTrainingsComponent', () => {
  let component: AwaitingTrainingsComponent;
  let fixture: ComponentFixture<AwaitingTrainingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AwaitingTrainingsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AwaitingTrainingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
