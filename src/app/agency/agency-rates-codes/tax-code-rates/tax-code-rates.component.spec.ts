import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaxCodeRatesComponent } from './tax-code-rates.component';

describe('TaxCodeRatesComponent', () => {
  let component: TaxCodeRatesComponent;
  let fixture: ComponentFixture<TaxCodeRatesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TaxCodeRatesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TaxCodeRatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
