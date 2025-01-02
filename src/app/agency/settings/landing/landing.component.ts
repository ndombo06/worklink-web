import { Component, OnInit } from '@angular/core';

@Component({
    selector: 'app-landing',
    templateUrl: './landing.component.html',
    styleUrls: ['./landing.component.css'],
    standalone: false
})
export class LandingComponent implements OnInit {

  selectedTab: string = 'account';

  constructor() { }

  ngOnInit(): void {
  }

  changeSelection(ref){
    if(ref){
      this.selectedTab = ref;
    }
  }

}
