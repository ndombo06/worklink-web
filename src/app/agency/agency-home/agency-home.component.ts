import { Component, inject, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-agency-home',
  templateUrl: environment.isCarRental? './agency-home.component.html': 'worklink-dashboard.component.html',
  styleUrls: ['./agency-home.component.css'],
  standalone: false,
})
export class AgencyHomeComponent implements OnInit {
  constructor() {}

  ngOnInit(): void {}
}
