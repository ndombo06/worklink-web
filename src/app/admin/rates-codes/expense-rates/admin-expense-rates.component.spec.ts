import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminExpenseRatesComponent } from './admin-expense-rates.component';

describe('ExpenseRatesComponent', () => {
  let component: AdminExpenseRatesComponent;
  let fixture: ComponentFixture<AdminExpenseRatesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminExpenseRatesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdminExpenseRatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
