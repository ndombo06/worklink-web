import { Component, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-footer',
    templateUrl: './footer.component.html',
    styleUrls: ['./footer.component.css'],
    standalone: false
})
export class FooterComponent implements OnInit {

  year: number;
  appName = environment.appName;

  constructor() { }

  ngOnInit(): void {
    this.year = (new Date()).getFullYear();
  }

}
