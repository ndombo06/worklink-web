import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FlexiWorkerReportComponent } from './flexi-worker-report.component';

describe('FlexiWorkerReportComponent', () => {
  let component: FlexiWorkerReportComponent;
  let fixture: ComponentFixture<FlexiWorkerReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FlexiWorkerReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FlexiWorkerReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
