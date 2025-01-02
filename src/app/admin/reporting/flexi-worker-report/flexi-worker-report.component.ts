import { Component, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-flexi-worker-report',
    templateUrl: './flexi-worker-report.component.html',
    styleUrls: ['./flexi-worker-report.component.css'],
    standalone: false
})
export class FlexiWorkerReportComponent implements OnInit {
  currency = environment.currency;

  constructor() { }

  ngOnInit(): void {
  }

}
