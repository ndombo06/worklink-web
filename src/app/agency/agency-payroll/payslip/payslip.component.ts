import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-payslip',
    templateUrl: './payslip.component.html',
    styleUrls: ['./payslip.component.css'],
    standalone: false
})
export class PayslipComponent implements OnInit {
  selectedTab: any = 'advices';
  workerName = "";

  constructor(
    private activateRoute: ActivatedRoute,

  ) { }

  ngOnInit(): void {
    this.activateRoute.params.subscribe((params) => {
      this.workerName = params["name"]
    });
  }

  selectTab(ref) {
    if(ref){
      this.selectedTab = ref;
    }
  }
}
