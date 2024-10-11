import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AwaitingTransportComponent } from './awaiting-transport.component';

describe('AwaitingTransportComponent', () => {
  let component: AwaitingTransportComponent;
  let fixture: ComponentFixture<AwaitingTransportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AwaitingTransportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AwaitingTransportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
