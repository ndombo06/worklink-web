import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PayAdvicesComponent } from './pay-advices.component';

describe('PayAdvicesComponent', () => {
  let component: PayAdvicesComponent;
  let fixture: ComponentFixture<PayAdvicesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PayAdvicesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PayAdvicesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
