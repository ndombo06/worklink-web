import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PermissionsTable } from './permissions-table.component';

describe('PermissionsTable', () => {
  let component: PermissionsTable;
  let fixture: ComponentFixture<PermissionsTable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PermissionsTable ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PermissionsTable);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
