import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HmrcSettingsComponent } from './hmrc-settings.component';

describe('HmrcSettingsComponent', () => {
  let component: HmrcSettingsComponent;
  let fixture: ComponentFixture<HmrcSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HmrcSettingsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HmrcSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
