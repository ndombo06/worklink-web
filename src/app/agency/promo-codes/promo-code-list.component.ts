import { Component, OnInit, TemplateRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { Page } from 'src/app/shared/models/page.model';
import { PromoCode } from 'src/app/shared/models/promo-code.model';
import { PromoCodeService } from 'src/app/shared/services/promo-code.service';
import { StorageService } from 'src/app/shared/services/storage.service';

@Component({
  selector: 'app-promo-code-list',
  templateUrl: './promo-code-list.component.html',
  standalone: false
})
export class PromoCodeListComponent implements OnInit {



  promoCodes: PromoCode[] = null;
  statuses: string[] = ["ACTIVE", "INACTIVE"];
  selectedPromoCodes: string[] = null;
  page: Page<PromoCode>;
  pageNumber: number = 0;
  pageSize: number = 25;
  sortBy: string = 'createdDate';
  directionAsc: Boolean = false;
  searchQuery: string = '';
  agencyId: any;
  codeForm: FormGroup;
  formSubmitted: false;

  constructor(private promoCodeService: PromoCodeService,
    private modalService: NgbModal,
    private storageService: StorageService,
    private fb: FormBuilder,
    private toast: ToastrService
  ) {
    this.agencyId =this.storageService.decrypt(localStorage.getItem('agentId'));
    this.codeForm = this.fb.group({
          id : [''],
          description : [''],
          status : [''],
          discount : ['', Validators.required],
          expiryDate : ['', Validators.required],
          code : ['', Validators.required],
          usageLimit : ['', Validators.required],
          agency : this.fb.group({
            id: [this.agencyId],
          })
        })
  }

  ngOnInit(): void {
    this.loadPromoCodes();
  }

  loadPromoCodes(): void {
    this.page = null;
    this.promoCodeService.getPromoCodes(this.agencyId, this.selectedPromoCodes, this.searchQuery, this.pageNumber, this.pageSize, this.sortBy, this.directionAsc)
      .subscribe((page: Page<PromoCode>) => {
        this.page = page;
        this.promoCodes = page.content;
      });
  }


  cancelPromo() {
    this.promoCodeService.deletePromoCode(this.codeForm.value.id)
    .subscribe((PromoCode) => {
      this.toast.success("Promotion cancelled");
      this.modalService.dismissAll();
      this.loadPromoCodes();
    });
  }


    activatePromo() {
      this.promoCodeService.activatePromoCode(this.codeForm.value.id)
      .subscribe((PromoCode) => {
        this.toast.success("Promotion activated");
        this.modalService.dismissAll();
        this.loadPromoCodes();
      });
    }


  createCode(form: FormGroup<any>) {
    if(form.invalid) this.toast.warning("Enter required fields");

    let expiryDate = new Date(form.value.expiryDate);
    let data = form.value;
    data.expiryDate = expiryDate.toISOString();

    form.value.id ==null ?
    this.promoCodeService.createPromoCode(data)
    .subscribe((PromoCode) => {
      this.toast.success("Promo code created");
      this.modalService.dismissAll();
      this.loadPromoCodes();
    }):
    this.promoCodeService.updatePromoCode(data)
    .subscribe((PromoCode) => {
      this.toast.success("Promo code created");
      this.modalService.dismissAll();
      this.loadPromoCodes();
    })
    ;
  }

  sort(sortBy: string){
    this.pageNumber = 0;
    if(this.sortBy === sortBy) this.directionAsc = !this.directionAsc ;
    this.sortBy = sortBy;
    this.loadPromoCodes();
  }

  resetPageNumber(){
    this.pageNumber = 0;
  }


  handlePageChange(event) {
    if(event == 'next'){
      this.pageNumber += 1;
    }else if(event == 'prev'){
      this.pageNumber -= 1;
    }
    this.loadPromoCodes();
  }

  openModal(modal){
    this.modalService.open(modal, {centered: true, size: 'lg'});
  }

  editCdoe(modal,code) {
    this.codeForm.patchValue(code);
    this.openModal(modal);
  }

}
