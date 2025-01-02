import { Component, OnInit } from '@angular/core';
declare var $: any;

@Component({
    selector: 'app-admin-container',
    templateUrl: './admin-container.component.html',
    styleUrls: ['./admin-container.component.css'],
    standalone: false
})
export class AdminContainerComponent implements OnInit {

  constructor( ) { }

  ngOnInit(): void {
    $("#sidebarToggle, #sidebarToggleTop").on("click", function (e) { 
      $("body").toggleClass("sidebar-toggled"), 
      $(".sidebar").toggleClass("toggled"), 
      $(".sidebar").hasClass("toggled") && $(".sidebar .collapse").collapse("hide") 
    });
  }

}
