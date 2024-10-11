import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuthorizedTransportComponent } from './authorized-transport.component';

describe('AuthorizedTransportComponent', () => {
  let component: AuthorizedTransportComponent;
  let fixture: ComponentFixture<AuthorizedTransportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AuthorizedTransportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AuthorizedTransportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
