import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExpenseRatesComponent } from './expense-rates.component';

describe('ExpenseRatesComponent', () => {
  let component: ExpenseRatesComponent;
  let fixture: ComponentFixture<ExpenseRatesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ExpenseRatesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ExpenseRatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
