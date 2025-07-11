import { Router } from "@angular/router";
import { Component, OnInit } from "@angular/core";
import { ToastrService } from "ngx-toastr";
import { AgencyService } from "src/app/shared/services/agency.service";
import { environment } from "src/environments/environment";
import { CurrencyResolutionService } from "src/app/shared/services/currency-resolution.service";

@Component({
    selector: "app-agency-billing",
    templateUrl: "./agency-billing.component.html",
    styleUrls: ["./agency-billing.component.css"],
    standalone: false,
})
export class AgencyBillingComponent implements OnInit {
    debitNotes: any;
    currency = environment.currency;

    page = 1;
    pageSize = 100;
    totalItems = 0;
    showin = 0;
    first: boolean;
    last: boolean;
    agencies: any;
    shifts: any;
    selectedAgent: any;
    appName = environment.appName;

    constructor(
        private router: Router,
        private toast: ToastrService,
        private agencyService: AgencyService,
        private currencyResolutionService: CurrencyResolutionService
    ) { }

    ngOnInit(): void {
        this.getDebitNotes();
        this.getAgencies();
    }


    getHeaderCurrency(formatted = true) {
        return this.currencyResolutionService.getHeaderCurrency(formatted);
    }

    getAgencies() {
        this.agencyService.getPaginatedAgencies(0, 1000).subscribe((data) => {
            // console.table(data.content);

            this.agencies = data.content;
        });
    }

    handleSelected(ele) {
        let ref = ele.target.value;
        // console.log(ele, ref);

        if (ref) {
            this.selectedAgent = ref;
            this.getDebitNotes();
        }
    }

    invoicePage(ref) {
        this.router.navigate(["/admin/billing/invoicing/" + ref]);
    }

    debitNotesPage() {
        this.router.navigate(["/admin/billing/debit-notes"]);
    }

    handlePageChange(event) {
        if (event == "next") {
            this.page += 1;
        } else if (event == "prev" && this.page != 1) {
            this.page -= 1;
        }

        this.getDebitNotes();
    }

    deleteAdminInvoice(id: any) {
        this.agencyService.deleteAdminInvoice(id).subscribe(
            (data) => {
                console.log(data);
                this.toast.info("Invoice deleted");
                this.ngOnInit();
            },
            (err) => { },
        );
    }

    getDebitNotes() {
        this.agencyService.viewAdminInvoices(this.page - 1, this.pageSize).subscribe((data) => {
            console.table(data);
            this.totalItems = data.totalElements;
            this.first = data.first;
            this.last = data.last;

            this.showin = data.numberOfElements;

            this.debitNotes = data.content;
        });
    }
}
