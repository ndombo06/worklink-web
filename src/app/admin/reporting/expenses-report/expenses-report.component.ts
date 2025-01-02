import { Component, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-expenses-report',
    templateUrl: './expenses-report.component.html',
    styleUrls: ['./expenses-report.component.css'],
    standalone: false
})
export class ExpensesReportComponent implements OnInit {
  currency = environment.currency;

  constructor() { }

  ngOnInit(): void {
  }

}
