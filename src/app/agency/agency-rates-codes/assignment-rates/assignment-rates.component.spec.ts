import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignmentRatesComponent } from './assignment-rates.component';

describe('AssignmentRatesComponent', () => {
  let component: AssignmentRatesComponent;
  let fixture: ComponentFixture<AssignmentRatesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssignmentRatesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssignmentRatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
