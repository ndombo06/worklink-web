import { Component, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-hmrc-settings',
    templateUrl: './hmrc-settings.component.html',
    styleUrls: ['./hmrc-settings.component.css'],
    standalone: false
})
export class HmrcSettingsComponent implements OnInit {
appName= environment.appName;

  constructor() { }

  ngOnInit(): void {
  }

}
