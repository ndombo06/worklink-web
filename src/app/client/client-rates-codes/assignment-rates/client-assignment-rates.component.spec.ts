import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientAssignmentRatesComponent } from './client-assignment-rates.component';

describe('ClientAssignmentRatesComponent', () => {
  let component: ClientAssignmentRatesComponent;
  let fixture: ComponentFixture<ClientAssignmentRatesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ClientAssignmentRatesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ClientAssignmentRatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
