import { Component, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-landing',
    templateUrl: './landing.component.html',
    styleUrls: ['./landing.component.css'],
    standalone: false
})
export class LandingComponent implements OnInit {

  selectedTab: string = 'account';
  isCarRental =  environment.isCarRental;

  constructor() { }

  ngOnInit(): void {
  }

  changeSelection(ref){
    if(ref){
      this.selectedTab = ref;
    }
  }

}
