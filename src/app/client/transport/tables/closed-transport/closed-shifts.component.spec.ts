import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClosedTransportComponent } from './closed-transport.component';

describe('ClosedTransportComponent', () => {
  let component: ClosedTransportComponent;
  let fixture: ComponentFixture<ClosedTransportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ClosedTransportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ClosedTransportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
