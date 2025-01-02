import { Component, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-agency-report',
    templateUrl: './agency-report.component.html',
    styleUrls: ['./agency-report.component.css'],
    standalone: false
})
export class AgencyReportComponent implements OnInit {
  currency = environment.currency;

  constructor() { }

  ngOnInit(): void {
  }

}
