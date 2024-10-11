import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuthorizedTrainingsComponent } from './authorized-trainings.component';

describe('AuthorizedTrainingsComponent', () => {
  let component: AuthorizedTrainingsComponent;
  let fixture: ComponentFixture<AuthorizedTrainingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AuthorizedTrainingsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AuthorizedTrainingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
