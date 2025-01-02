import { Component, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-expenses-claimed',
    templateUrl: './payroll-settings.component.html',
    styleUrls: ['./payroll-settings.component.css'],
    standalone: false
})
export class PayrollSettingsComponent implements OnInit {
appName= environment.appName;

  constructor() { }

  ngOnInit(): void {
  }

}
