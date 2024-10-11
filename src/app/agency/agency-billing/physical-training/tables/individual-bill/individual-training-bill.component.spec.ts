import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndividualTrainingBill } from './new-trainings.component';

describe('IndividualTrainingBill', () => {
  let component: IndividualTrainingBill;
  let fixture: ComponentFixture<IndividualTrainingBill>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IndividualTrainingBill ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IndividualTrainingBill);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
