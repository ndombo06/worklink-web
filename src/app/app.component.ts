import { Component, ElementRef, HostBinding, Renderer2, ViewChild } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.css'
    ],
    standalone: false
})


export class AppComponent {
  // @ViewChild('skipper', {static: false} ) skipper: ElementRef;
  // @ViewChild('goToTop', {static: false} ) goToTop: ElementRef;
  @HostBinding(`style.--primarycustom`) primarycustom =   environment.primarycustom;
  @HostBinding(`style.--dangercustom`) dangercustom =   environment.dangercustom;
  @HostBinding(`style.--primarymaincustom`) primarymaincustom =   environment.primarymaincustom;
  @HostBinding(`style.--dangeraccentcustom`) dangeraccentcustom =   environment.dangerAccentCustom;
  @HostBinding(`style.--primaryaccentcustom`) primaryaccentcustom =   environment.primaryaccentcustom;


  title = 'worklinkangular';
  currentUrl: any = '';






  constructor(
    private router: Router,
    private renderer: Renderer2
  ) {


    this.setCssVariable('--primarycustom', environment.primarycustom);
    this.setCssVariable('--dangercustom', environment.dangercustom);
    this.setCssVariable('--primarymaincustom', environment.primarymaincustom);
    this.setCssVariable('--dangeraccentcustom', environment.dangerAccentCustom);
    this.setCssVariable('--primaryaccentcustom', environment.primaryaccentcustom);

    router.events.subscribe((e) => {
      if (e instanceof NavigationEnd) {
        e.url.replace('#content', '');
        if (e.url != '') {
          this.currentUrl = e.url;
        } else {
          this.currentUrl ='';
        }
      }
    });
  }

  setCssVariable(variable: string, value: string): void {
    document.documentElement.style.setProperty(variable, value);
  }


  public skipToMainContent(): void {
    this.router.events.subscribe((e) => {
      if (e instanceof NavigationEnd) {

        console.log(e.url, this.currentUrl);
        e.url =  e.url.replace('#content', '');
        console.log(e.url, this.currentUrl);

        console.log(e);

        if (e.url != '') {
          this.currentUrl = e.url;
        } else {
          this.currentUrl ='';
        }
      }
    });
  }

  public GoBackToTop(): void {
  }
}
