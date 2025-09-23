import { Component, EventEmitter, OnInit, Input, Output } from "@angular/core";
import { ControlContainer, UntypedFormBuilder, UntypedFormGroup } from "@angular/forms";
import { Router } from "@angular/router";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { ToastrService } from "ngx-toastr";
import { AgencyService } from "src/app/shared/services/agency.service";
import { StorageService } from "src/app/shared/services/storage.service";
import { TransportService } from "src/app/shared/services/transport.service";
import { UntypedFormArray, Validators } from "@angular/forms";
import { AssetService } from "src/app/shared/services/asset.service";
import { ShiftService } from "src/app/shared/services/shift.service";
import { AuthService } from "src/app/shared/services/auth.service";
import { TaxRateService, TaxRate } from "src/app/shared/services/tax-rate.service";
import { environment } from "src/environments/environment";
import { CurrencyResolutionService } from "src/app/shared/services/currency-resolution.service";

@Component({
    selector: "app-rates-tab",
    templateUrl: "./rates-tab.component.html",
    styleUrls: ["./rates-tab.component.css"],
    standalone: false,
})
export class RatesTabComponent implements OnInit {
    @Input("vehicle") vehicle: any;
    @Input("form") form: UntypedFormGroup;
    // @Input('job') job: any;
    @Input("showExcessMileageRate") showExcessMileageRate: boolean;
    @Input("tabindex") tabindex: string; // Ensure tabindex is initialized
    @Output() formO = new EventEmitter<UntypedFormGroup>();
    @Output() tabindexO = new EventEmitter<string>();

    vehicles: any;
    locations: any;
    selectedDirectorate: any;
    currency = environment.currency;
    locationFilter: number = null;
    editForm: UntypedFormGroup;

    page = 1;
    pageSize = 20;
    totalItems = 0;
    showin = 0;
    first: boolean;
    last: boolean;

    userType: string;
    clients: any;
    searchCriteria: string = null;
    rateType = "D";
    availableTaxRates: TaxRate[] = [];

    constructor(
        private shiftsService: ShiftService,
        private toast: ToastrService,
        private modalService: NgbModal,
        private assetService: AssetService,
        private agencyService: AgencyService,
        private transportService: TransportService,
        private storageService: StorageService,
        private fb: UntypedFormBuilder,
        private authService: AuthService,
        private currencyResolutionService: CurrencyResolutionService,
        private taxRateService: TaxRateService
    ) {
        this.userType = authService.getUserType();
    }

    getHeaderCurrency(formatted = true) {
        return this.currencyResolutionService.getHeaderCurrency(formatted, this.vehicle);
    }

    ngOnInit(): void {
        if (!environment.isCarRental) {
            this.getVehicles();
        }

        this.editForm = this.fb.group({
            id: 0,
        });

        // Load available tax rates
        this.loadAvailableTaxRates();
    }

    enableEdit() {
        this.form.enable();
    }

    disableForm() {
        this.form.disable();
    }

    track(index: number, item: any) {
        return item?.value?.weekDay || index;
    }

    get ratesArray() {
        return <UntypedFormArray>this.form.get("vehicleRates");
    }

    handlePageChange(event) {
        if (event == "next") {
            this.page += 1;
        } else if (event == "prev" && this.page != 1) {
            this.page -= 1;
        }

        this.getVehicles();
    }

    getVehicles() {
        this.assetService
            .getAgencyAssets(
                this.storageService.decrypt(localStorage.getItem("agentId")),
                "VEHICLE",
                this.searchCriteria,
                this.page - 1,
                this.pageSize,
            )
            .subscribe((data) => {
                this.totalItems = data.totalElements;
                this.first = data.first;
                this.last = data.last;

                if (this.page * this.pageSize > data.totalElements) {
                    this.showin = data.totalElements;
                } else {
                    this.showin = this.page * this.pageSize;
                }

                let array = data.content;
                array.sort(function (a, b) {
                    if (a.name < b.name) {
                        return -1;
                    }
                    if (a.name > b.name) {
                        return 1;
                    }
                    return 0;
                });

                this.vehicles = array;
            });
    }

    getLocations() {
        this.shiftsService.getPaginatedShiftLocations(this.page - 1, 1000).subscribe((data) => {
            this.locations = data.content;
        });
    }

    openModal(modal) {
        this.modalService.open(modal, { centered: true });
    }

    deleteDirectorate() {
        if (this.selectedDirectorate.id) {
            this.shiftsService.deleteShiftDirectorate(this.selectedDirectorate.id).subscribe((resp) => {
                this.modalService.dismissAll();
                this.getVehicles();
                this.toast.success("Directorate Deleted Successfully");
            });
        } else {
            this.toast.warning("Missing Required Info");
        }
    }

    updateVehicle() {
        // Build a minimal payload for rates update to avoid sending unrelated fields (e.g., stock)
        const v = this.form.value;
        const payload: any = {
            id: v.id,
            // Only include agency id if present
            agency: v.agency?.id ? { id: v.agency.id } : undefined,
            depositAmt: v.depositAmt,
            minHireDays: v.minHireDays,
            maxDailyMileage: v.maxDailyMileage,
            excessMileageRate: v.excessMileageRate,
            hourlyRate: v.hourlyRate,
            mileageRate: v.mileageRate,
            taxExempt: v.taxExempt,
            taxInclusive: v.taxInclusive,
            customTaxRateId: v.customTaxRateId,
        };

        // For daily rates, send the vehicleRates array (rate + weekDay only)
        if (this.rateType === 'D' && this.ratesArray?.controls?.length) {
            payload.vehicleRates = this.ratesArray.value.map((r: any) => ({
                rate: r.rate,
                weekDay: r.weekDay,
            }));
        } else {
            // For hourly rate type, vehicleRates can be empty
            payload.vehicleRates = [];
        }

        // Remove undefined keys
        Object.keys(payload).forEach((k) => (payload[k] === undefined ? delete payload[k] : null));

        this.transportService.updateVehicleRates(payload).subscribe(() => {
            this.toast.success("Info updated");
            this.disableForm();
        });
    }

    updateDirectorate(form: UntypedFormGroup) {
        if (form.valid) {
            this.shiftsService.updateShiftDirectorate(form.value).subscribe((resp) => {
                // console.table(resp);
                this.modalService.dismissAll();
                this.getVehicles();
                this.toast.success("Directorate Updated Successfully");
            });
        } else {
            this.toast.warning("Missing Required Info");
        }
    }

    loadDirectorate(ref, modal, edit) {
        if (ref) {
            this.vehicles.forEach((r) => {
                if (r.id == ref) {
                    this.selectedDirectorate = r;
                }
            });

            if (edit && this.selectedDirectorate) {
                this.editForm = this.fb.group({
                    id: [this.selectedDirectorate.id, Validators.required],
                    locationId: [this.getLocationId(this.selectedDirectorate.location), Validators.required],
                    name: [this.selectedDirectorate.name, Validators.required],
                    postCode: [this.selectedDirectorate.postCode, Validators.required],
                    phoneNumber: [this.selectedDirectorate.phoneNumber, Validators.required],
                });
            }
        }

        if (modal) {
            this.openModal(modal);
        }
    }

    getLocationId(ref) {
        let lid;

        if (ref) {
            this.locations?.forEach((r) => {
                if (r.name == ref) {
                    lid = r.id;
                }
            });
        }

        return lid;
    }

    loadAvailableTaxRates() {
        const agencyId = parseInt(this.storageService.decrypt(localStorage.getItem('agentId')));
        this.taxRateService.getActiveTaxRatesByAgency(agencyId).subscribe(
            (rates: TaxRate[]) => {
                this.availableTaxRates = rates;
            },
            (error) => {
                console.error('Error loading tax rates:', error);
            }
        );
    }
}
