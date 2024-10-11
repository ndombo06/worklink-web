import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookedTransportComponent } from './booked-transport.component';

describe('BookedTransportComponent', () => {
  let component: BookedTransportComponent;
  let fixture: ComponentFixture<BookedTransportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BookedTransportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BookedTransportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
