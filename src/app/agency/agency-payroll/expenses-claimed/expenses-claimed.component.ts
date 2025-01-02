import { Component, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-expenses-claimed',
    templateUrl: './expenses-claimed.component.html',
    styleUrls: ['./expenses-claimed.component.css'],
    standalone: false
})
export class ExpensesClaimedComponent implements OnInit {
  currency = environment.currency;

  constructor() { }

  ngOnInit(): void {
  }

}
