import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgencyPermissionsComponent } from './agency-permissions.component';

describe('AgencyPermissionsComponent', () => {
  let component: AgencyPermissionsComponent;
  let fixture: ComponentFixture<AgencyPermissionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AgencyPermissionsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AgencyPermissionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
