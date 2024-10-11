import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewPayslipsComponent } from './new-payslips.component';

describe('NewPayslipsComponent', () => {
  let component: NewPayslipsComponent;
  let fixture: ComponentFixture<NewPayslipsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NewPayslipsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NewPayslipsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
