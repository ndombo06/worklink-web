import { Component, OnInit } from '@angular/core';
declare var $: any;

@Component({
    selector: 'app-client-container',
    templateUrl: './client-container.component.html',
    styleUrls: ['./client-container.component.css'],
    standalone: false
})
export class ClientContainerComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
    $("#sidebarToggle, #sidebarToggleTop").on("click", function (e) { 
      $("body").toggleClass("sidebar-toggled"), 
      $(".sidebar").toggleClass("toggled"), 
      $(".sidebar").hasClass("toggled") && $(".sidebar .collapse").collapse("hide") 
    });
  }

}
