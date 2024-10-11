import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignmentCodesComponent } from './assignment-codes.component';

describe('AssignmentCodesComponent', () => {
  let component: AssignmentCodesComponent;
  let fixture: ComponentFixture<AssignmentCodesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssignmentCodesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssignmentCodesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
