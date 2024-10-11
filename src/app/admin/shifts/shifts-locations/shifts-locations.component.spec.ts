import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShiftsLocationsComponent } from './shifts-locations.component';

describe('ShiftsLocationsComponent', () => {
  let component: ShiftsLocationsComponent;
  let fixture: ComponentFixture<ShiftsLocationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ShiftsLocationsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ShiftsLocationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
