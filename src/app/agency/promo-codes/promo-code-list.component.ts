import { Component, OnInit } from '@angular/core';
import { Page } from 'src/app/shared/models/page.model';
import { PromoCode } from 'src/app/shared/models/promo-code.model';
import { PromoCodeService } from 'src/app/shared/services/promo-code.service';

@Component({
  selector: 'app-promo-code-list',
  templateUrl: './promo-code-list.component.html',
  standalone: false
})
export class PromoCodeListComponent implements OnInit {
  promoCodes: PromoCode[] = [];
  page: Page<PromoCode>;
  pageNumber: number = 0;
  pageSize: number = 25;
  sort: string = 'createdDate';
  direction: string = 'DESC';

  constructor(private promoCodeService: PromoCodeService) {}

  ngOnInit(): void {
    this.loadPromoCodes();
  }

  loadPromoCodes(): void {
    this.promoCodeService.getPromoCodes(undefined, undefined, undefined, this.pageNumber, this.pageSize, this.sort, this.direction)
      .subscribe((page: Page<PromoCode>) => {
        this.page = page;
        this.promoCodes = page.content;
      });
  }

}
