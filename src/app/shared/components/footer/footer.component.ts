import { Component, OnInit } from '@angular/core';

@Component({
    selector: 'app-footer',
    templateUrl: './footer.component.html',
    styleUrls: ['./footer.component.css'],
    standalone: false
})
export class FooterComponent implements OnInit {

  year: number;
  
  constructor() { }

  ngOnInit(): void {
    this.year = (new Date()).getFullYear();
  }

}
