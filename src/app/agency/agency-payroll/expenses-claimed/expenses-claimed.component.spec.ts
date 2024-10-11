import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExpensesClaimedComponent } from './expenses-claimed.component';

describe('ExpensesClaimedComponent', () => {
  let component: ExpensesClaimedComponent;
  let fixture: ComponentFixture<ExpensesClaimedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ExpensesClaimedComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ExpensesClaimedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
