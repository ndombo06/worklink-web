import { ActivatedRoute, Router } from "@angular/router";
import { Component, OnInit } from "@angular/core";
import { DatePipe } from "@angular/common";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { ToastrService } from "ngx-toastr";
import { AgencyService } from "src/app/shared/services/agency.service";
import { ClientService } from "src/app/shared/services/client.service";
import { StorageService } from "src/app/shared/services/storage.service";
import * as fileSaver from "file-saver";
import { AuthService } from "src/app/shared/services/auth.service";
import { environment } from "src/environments/environment";
import { CurrencyService } from "src/app/shared/services/currency.service";
import { CurrencyResolutionService } from "src/app/shared/services/currency-resolution.service";

@Component({
    selector: "app-my-billing",
    templateUrl: "./my-billing.component.html",
    styleUrls: ["./my-billing.component.css"],
    standalone: false,
})
export class MyBillingComponent implements OnInit {
    debitNotes: any;
    startFilter: string;
    endFilter: string;
    currency = environment.currency;

    page = 1;
    pageSize = 20;
    totalItems = 0;
    showin = 0;
    first: boolean;
    last: boolean;
    userType: any;

    constructor(
        private router: Router,
        private toast: ToastrService,
        private clientService: ClientService,
        private agencyService: AgencyService,
        private modalService: NgbModal,
        private storageService: StorageService,
        public datePipe: DatePipe,
        private activateRoute: ActivatedRoute,
        private authService: AuthService,
        private currencyResolutionService: CurrencyResolutionService,
    ) {
        this.userType = authService.getUserType();
    }


    getHeaderCurrency(formatted = true) {
        return this.currencyResolutionService.getHeaderCurrency(formatted);
    }

    ngOnInit(): void {
        if (this.userType == "client") {
            this.getClientInvoices();
        } else {
            this.getAgencyInvoices();
        }
    }

    getClientInvoices() {
        this.agencyService
            .getClientInvoices(
                this.storageService.decrypt(localStorage.getItem("clientId")),
                this.page - 1,
                this.pageSize,
            )
            .subscribe(
                (data) => {
                    this.totalItems = data.totalElements;
                    this.first = data.first;
                    this.last = data.last;

                    if (this.page * this.pageSize > data.totalElements) {
                        this.showin = data.totalElements;
                    } else {
                        this.showin = this.page * this.pageSize;
                    }

                    this.debitNotes = data.content;
                    this.debitNotes.forEach((p) => {
                        let total = 0;
                        p.invoiceItemResult.forEach((i) => {
                            total += i.numberOfHoursWorked;
                        });
                        p.units = total;
                    });
                },
                (err) => { },
            );
    }

    getAgencyInvoices() {
        this.agencyService
            .getAdminAgencyInvoices(
                this.storageService.decrypt(localStorage.getItem("agentId")),
                this.page - 1,
                this.pageSize,
            )
            .subscribe(
                (data) => {
                    this.totalItems = data.totalElements;
                    this.first = data.first;
                    this.last = data.last;

                    if (this.page * this.pageSize > data.totalElements) {
                        this.showin = data.totalElements;
                    } else {
                        this.showin = this.page * this.pageSize;
                    }

                    this.debitNotes = data.content;
                    this.debitNotes.forEach((p) => {
                        let total = 0;
                        p.invoiceItemResult.forEach((i) => {
                            total += i.numberOfHoursWorked;
                        });
                        p.units = total;
                    });
                },
                (err) => { },
            );
    }

    invoicePage(ref) {
        if (this.userType == "client") {
            this.router.navigate(["/client/billing/invoice/" + ref]);
        } else {
            this.router.navigate(["/agency/billing/invoice/my-bills/" + ref]);
        }
    }

    handlePageChange(event) {
        if (event == "next") {
            this.page += 1;
        } else if (event == "prev" && this.page != 1) {
            this.page -= 1;
        }

        this.getClientInvoices();
    }
}
// test commit after conflicts
