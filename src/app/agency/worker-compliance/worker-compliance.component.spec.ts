import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShiftsDirectoratesComponent } from './worker-compliance.component';

describe('ShiftsDirectoratesComponent', () => {
  let component: ShiftsDirectoratesComponent;
  let fixture: ComponentFixture<ShiftsDirectoratesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ShiftsDirectoratesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ShiftsDirectoratesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
