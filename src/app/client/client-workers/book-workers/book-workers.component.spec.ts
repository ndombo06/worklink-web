import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookWorkersComponent } from './book-workers.component';

describe('BookWorkersComponent', () => {
  let component: BookWorkersComponent;
  let fixture: ComponentFixture<BookWorkersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BookWorkersComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BookWorkersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
