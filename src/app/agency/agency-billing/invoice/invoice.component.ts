import { Component, OnInit, signal } from "@angular/core";
import { DatePipe } from "@angular/common";
import { ActivatedRoute, Router } from "@angular/router";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { ToastrService } from "ngx-toastr";
import { AgencyService } from "src/app/shared/services/agency.service";
import { ClientService } from "src/app/shared/services/client.service";
import { StorageService } from "src/app/shared/services/storage.service";
import * as fileSaver from "file-saver";
import { environment } from "src/environments/environment";
import { AuthService } from "src/app/shared/services/auth.service";
import { WorkerService } from "src/app/shared/services/worker.service";
import { VehicleBookingService } from "src/app/shared/services/vehicle-booking.service";
import { CurrencyResolutionService } from "src/app/shared/services/currency-resolution.service";

@Component({
    selector: "app-invoice",
    templateUrl: "./invoice.component.html",
    styleUrls: ["./invoice.component.css"],
    standalone: false,
})
export class InvoiceComponent implements OnInit {
    debitNotes: any;
    debitNoteId: any;
    clients: any;
    appName = environment.appName;

    sendEmail = false;
    invoiceItems: any;
    discount: Float32Array;
    currency = environment.currency;

    clientFilter: string;
    startFilter: string;
    endFilter: string;
    refEdit: number;

    invoiceId: number;

    page = 1;
    pageSize = 100;
    totalItems = 0;
    showin = 0;
    first: boolean;
    last: boolean;

    loading2: boolean;
    agency: any;
    client: any;
    saveDiscount: boolean = false;
    paymentRefNo: string;
    paymentRef: any = "";
    type: any;
    amount: any;
    invoiceShifts: any[];
    agentId: any;
    userType: any;
    invoiceShifts2: any;
    groupedShifts: any;
    invoiceShifts3: any[];
    worker: any;
    payer: any;
    payee: any;
    invoice: any;
    groupedTrainings: any;
    isCarRental = environment.isCarRental;
    vehicleBooking: any;
    vehicleBookingDisplayData = signal(null);
    constructor(
        private router: Router,
        private toast: ToastrService,
        private clientService: ClientService,
        private agencyService: AgencyService,
        private workerService: WorkerService,
        private modalService: NgbModal,
        private authService: AuthService,
        private storageService: StorageService,
        private bookingService: VehicleBookingService,
        public datePipe: DatePipe,
        private activateRoute: ActivatedRoute,
        private currencyResolutionService: CurrencyResolutionService,
    ) {
        this.userType = authService.getUserType();
    }

    getHeaderCurrency(formatted: boolean, dataItem?: any): string {
        return this.currencyResolutionService.getHeaderCurrency(formatted, dataItem);
    }

    ngOnInit(): void {
        this.activateRoute.params.subscribe((params) => {
            this.invoiceId = params["invoiceId"];
        });

        this.getDebitNote();
    }

    getPaidVia(paymentRef: string) {
        if (!paymentRef) {
            return "-";
        }

        const trimmedRef = paymentRef.trim();

        // Check if it's a URL
        try {
            new URL(trimmedRef);

            // It's a URL, check the provider
            if (trimmedRef.includes("paynow")) {
                return "Mobile Money";
            }
            if (trimmedRef.includes("stripe")) {
                return "Card";
            }

            return trimmedRef; // Unknown URL type
        } catch {
            // Not a URL, return the string itself
            return trimmedRef || "-";
        }
    }
    getVehicleBookingDisplayData(booking) {
        const invoice = booking.invoices[0];
        const vehicle = booking.vehicle;
        const createdByProvider = !invoice.invoiceItemResult.find((item) =>
            item.description.includes("3% Booking fee"),
        );

        // 1. invoice items
        const allItems = invoice.invoiceItemResult.filter(
            (item) => !item.description.includes("3% Booking fee"),
        );
        const vehicleBookingItems = allItems.filter((item) =>
            item.description.includes("Car rental for"),
        );

        const totalDaysHired = vehicleBookingItems.length;
        const vehicleAddOnItems = allItems
            .filter((item) => !item.description.includes("Car rental for"))
            .map((item) => {
                return {
                    description: item.description.trim(),
                    units: `x${totalDaysHired} days`,
                    rate: item.rate,
                    total: item.netAmount,
                };
            });

        const reservationFee = {
            description: "Reservation Fee",
            units: null,
            rate: null,
            total: invoice.invoiceItemResult.find((item) => item.description.includes("3% Booking fee"))
                ?.total,
        };

        // 2. totals - subtotal, total, discount, days hired
        const total = invoice.totalAmount;
        const subtotal = invoice.subTotalAmount;
        const discount = invoice.discount || 0;
        const amountDue = total - invoice.payments.reduce((acc, payment) => acc + payment.total, 0);

        // Vehicle booking items need to be reduced to just one item
        const item = vehicleBookingItems;
        const reducedVehicleBookingItem = {
            description: `${vehicle.color} ${vehicle.name} ${vehicle.model}`,
            units: `x${totalDaysHired} days`,
            rate: vehicle.vehicleRates.find((item) => item.weekDay === "MTF").rate,
            total: vehicleBookingItems.reduce((acc, item) => acc + item.netAmount, 0),
        };

        const items = [reducedVehicleBookingItem, ...vehicleAddOnItems];
        if (reservationFee.total) {
            items.push(reservationFee);
        }

        return {
            booking,
            invoice,
            vehicle,
            items,
            totals: {
                total,
                subtotal,
                discount,
                totalDaysHired,
                amountDue,
            },
            agency: vehicle.agency || booking.agency,
        };
    }

    getDebitNote() {
        this.agencyService.getClientInvoice(this.invoiceId).subscribe(async (data) => {
            this.invoice = data;

            // Check if the invoice has a vehicleBookingId
            // This would mean it is a vehicle rental for MyKarLink
            if (this.invoice.vehicleBookingId) {
                this.getBooking(this.invoice.vehicleBookingId);
            }

            this.agentId = data.agentId;

            if (data.agencyId != null) this.agency = await this.getAgency(data.agencyId, false);
            if (data.workerId != null) this.worker = await this.getWorker(data.workerId);
            if (data.clientId != null) this.client = await this.getClient(data.clientId);
            if (data.payeeId != null) this.payee = await this.getAgency(data.payeeId, true);

            this.totalItems = data.totalElements;
            this.first = data.first;
            this.last = data.last;

            if (this.page * this.pageSize > data.totalElements) {
                this.showin = data.totalElements;
            } else {
                this.showin = this.page * this.pageSize;
            }

            for (var i = 0; i < data.invoiceItemResult.length; i++) {
                data.invoiceItemResult[i].numberOfHoursWorked =
                    Math.round(parseFloat(data.invoiceItemResult[i]?.numberOfHoursWorked) * 100) / 100;
            }

            this.invoiceItems = data;
            if (data.discount && data.vatAmount) {
                let num = parseFloat(this.invoiceItems.totalAmount) - parseFloat(data.vatAmount);
                this.invoiceItems.actualTotal = Math.round(num * 100) / 100;
            } else if (data.discount) {
                let num = parseFloat(this.invoiceItems.totalAmount) - parseFloat(data.vatAmount);
                this.invoiceItems.actualTotal = Math.round(num * 100) / 100;
            } else if (data.vatAmount) {
                let num = parseFloat(this.invoiceItems.totalAmount) - parseFloat(data.vatAmount);
                this.invoiceItems.actualTotal = Math.round(num * 100) / 100;
            } else {
                this.invoiceItems.actualTotal =
                    Math.round(parseFloat(this.invoiceItems.totalAmount) * 100) / 100;
            }

            console.log(this.invoiceItems);
            let tot =
                this.invoiceItems.actualTotal +
                parseFloat(data?.vatAmount ?? 0) -
                parseFloat(data?.discount ?? 0);
            for (var i = 0; i < data.paymentRef.length; i++) {
                if (data.paymentRef[i].total) {
                    data.paymentRef[i].amountDue = tot;
                    tot = tot - parseFloat(data.paymentRef[i].total);
                    data.paymentRef[i].totalDue = tot;
                    console.log(data.paymentRef[i]);
                }
            }
            console.log(this.invoiceItems);

            // Combine shifts
            this.invoiceShifts = [];
            var arr = [];
            let shifts = data.invoiceItemResult;

            for (var i = 0; i < shifts.length; i++) {
                var shift = shifts[i];

                if (shift.shiftId == null) {
                    this.invoiceShifts.push(shift);
                } else {
                    if (!arr.includes(shifts[i].shiftId)) {
                        var shiftId = shifts[i].shiftId;

                        for (var j = 0; j < shifts.length; j++) {
                            if (shifts[j].shiftId == shiftId && i != j) {
                                var total = parseFloat(shift.total) + parseFloat(shifts[j].total);
                                var numberOfHoursWorked =
                                    parseFloat(shift.numberOfHoursWorked) + parseFloat(shifts[j].numberOfHoursWorked);
                                shift.total = Math.round(total * 100) / 100;
                                shift.numberOfHoursWorked = Math.round(numberOfHoursWorked * 100) / 100;
                                // console.log(shifts);
                            }
                        }
                        arr.push(shiftId);
                        this.invoiceShifts.push(shift);
                    }
                }
            }

            console.log(this.invoiceShifts);

            this.discount = data.discount;

            //Combine shifts with same ass code and shift type
            var invoiceItemGroup = [];
            var trainingsCombined = [];
            this.invoiceShifts.forEach((e) => {
                if (e.trainingId != null) {
                    console.log(e.shiftType, e.assignmentCode);
                    let row = trainingsCombined.find((i) => i.description == e.description);
                    if (row == null) {
                        trainingsCombined.push({
                            id: e.id,
                            trainingCount: 1,
                            shiftType: e.shiftType,
                            description: e.description,
                            assignmentCode: e.assignmentCode,
                            clientId: e.clientId,
                            client: e.client,
                            total: e.total,
                            clientName: e.client,
                            numberOfHoursWorked: e.numberOfHoursWorked,
                            trainings: [e],
                        });
                    } else {
                        row.trainingCount += 1;
                        row.numberOfHoursWorked =
                            Number(e.numberOfHoursWorked) + Number(row.numberOfHoursWorked);
                        row.total = parseFloat(e.total) + parseFloat(row.total);
                        row.trainings.push(e);
                    }
                } else {
                    console.log(e.shiftType, e.assignmentCode);
                    let row = invoiceItemGroup.find(
                        (i) =>
                            i.shiftType == e.shiftType &&
                            i.assignmentCode == e.assignmentCode &&
                            i.clientId == e.clientId,
                    );
                    if (row == null) {
                        invoiceItemGroup.push({
                            id: e.id,
                            shiftCount: 1,
                            shiftType: e.shiftType,
                            rate: e.rate,
                            assignmentCode: e.assignmentCode,
                            clientId: e.clientId,
                            client: e.client,
                            total: e.total,
                            clientName: e.client,
                            numberOfHoursWorked: e.numberOfHoursWorked,
                            shifts: [e],
                        });
                    } else {
                        row.shiftCount += 1;
                        row.numberOfHoursWorked =
                            Number(e.numberOfHoursWorked) + Number(row.numberOfHoursWorked);
                        row.total = parseFloat(e.total) + parseFloat(row.total);
                        row.shifts.push(e);
                    }
                }
            });
            this.invoiceShifts2 = invoiceItemGroup;
            this.invoiceShifts3 = trainingsCombined;
        });
    }

    getWorker(workerId) {
        this.workerService.getWorkerById(workerId).subscribe((data) => {
            this.worker = data;
            this.setPayerAndPayer();
        });
    }

    getAgency(agentId, payee) {
        this.agencyService.getAgencyById(agentId).subscribe((data) => {
            if (payee) {
                this.payee = data;
            } else {
                this.agency = data;
            }

            this.setPayerAndPayer();
        });
    }

    getBooking(bookingId) {
        this.bookingService.getBookingById(bookingId).subscribe((data) => {
            this.vehicleBooking = data;
            const displayData = this.getVehicleBookingDisplayData(data);
            this.vehicleBookingDisplayData.set(displayData);
        });
    }

    getClient(clientId) {
        this.clientService.getClientById(clientId).subscribe((data) => {
            this.client = data;
            this.setPayerAndPayer();
        });
    }

    parseFloat(val) {
        return parseFloat(val);
    }

    openModal(modal, shifts) {
        console.log(shifts);
        this.groupedShifts = shifts.shifts;

        this.modalService.open(modal, { centered: true });
    }

    openTrainingsModal(modal, shifts) {
        console.log(shifts);
        this.groupedTrainings = shifts.trainings;
        console.log(this.groupedTrainings);

        this.modalService.open(modal, { centered: true });
    }

    openModalOnly(modal) {
        this.modalService.open(modal, { centered: true });
    }

    publish() {
        this.agencyService.publishInvoice(this.invoiceId, this.sendEmail).subscribe(
            (data) => {
                // console.log(data);
                this.toast.success(data.message);
                this.ngOnInit();
            },
            (err) => {
                if (err.status == 0) {
                    this.toast.error("Network Connection Failure");
                } else if (err.error?.message) {
                    this.toast.error(err.error.message);
                } else if (err.error?.error?.message) {
                    this.toast.error(err.error.error.message);
                } else if (err.status == 500) {
                    this.toast.error("Internal Server Error");
                }
            },
        );
    }

    downloadInvoice(ref, typ) {
        if (ref && typ) {
            this.loading2 = true;
            this.agencyService.downloadInvoice(ref, typ).subscribe(
                (resp) => {
                    this.loading2 = false;
                    fileSaver.saveAs(resp, "Invoice for Reference " + ref + "." + typ.toLowerCase());
                    // const url = window.URL.createObjectURL(resp);
                    // window.open(url);
                },
                (err) => {
                    console.log(err);
                    this.toast.error("An Error Occured:  " + err.status);
                    this.loading2 = false;
                },
            );
        } else {
            this.toast.warning("No Reference Found");
        }
    }

    setPayerAndPayer() {
        let data = this.invoice;
        // console.log(data.invoiceType);
        if (data.invoiceType == "AGENCY") {
            this.payee = {
                agencyId: 1,
                name: environment.appName + " Billing",
                email: "accounts@myworklink.uk",
                telephone: "01919191",
                address: {
                    firstLine: "82 Coresbrook Way",
                    town: "Knaphill, Surrey",
                    postcode: "GU21 2 TP",
                },
                billingEmail: "billing@myworklink.uk",
                status: "ACTIVE",
                createdBy: "chrissd",
                service: "Test",
            };

            this.payer = this.agency;
        }

        if (data.invoiceType == "CLIENT") {
            this.payer = this.client;
            this.payee = this.agency;
        }

        if (data.invoiceType == "WORKERTRAINING") {
            this.payer = this.worker;
            this.payee = this.agency;
        }

        if (data.invoiceType == "AGENCYTRAINING") {
            this.payer = this.agency;
            this.payee = this.payee;
        }
    }

    setDiscount() {
        if (this.discount != null) {
            this.agencyService.setDiscount(this.invoiceId, this.discount).subscribe(
                (resp) => {
                    this.toast.success(resp.message);
                    this.ngOnInit();
                },
                (err) => {
                    //
                    if (err.status == 0) {
                        this.toast.error("Network Connection Failure");
                    } else if (err.error?.message) {
                        this.toast.error(err.error.message);
                    } else if (err.status == 500) {
                        this.toast.error("Internal Server Error");
                    } else {
                        this.toast.error("Request Failed: " + err.status);
                    }
                },
            );
            this.saveDiscount = false;
        } else {
            this.toast.warning("Missing discount.");
        }
    }

    toggleDiscount() {
        this.saveDiscount = !this.saveDiscount;
    }

    addRefNumber() {
        // console.log(this.type, this.paymentRef, this.amount, this.invoiceId);
        if (true) {
            var formData: any = new FormData();
            formData.append("paymentRefNo", this.paymentRefNo ?? "");
            this.agencyService
                .addRefNumber(this.invoiceId, this.paymentRef, this.type, this.amount)
                .subscribe(
                    (resp) => {
                        this.refEdit = null;
                        this.paymentRef = "";
                        this.amount = "";
                        this.toast.success("Payment Ref Number Updated Successfully");
                        this.loading2 = !this.loading2;
                        this.modalService.dismissAll();
                        this.ngOnInit();

                        // this.invoiceId,this.paymentRef, this.type, this.amount =
                    },
                    (err) => {
                        if (err.status == 0) {
                            this.toast.error("Network Connection Failure");
                        }
                        // else if(err.error?.message){
                        //   this.toast.error(err.error.message);
                        // }
                        // else if(err.status == 400){
                        // this.toast.error('Missing Required Info.');
                        // }
                        else if (err.status == 500) {
                            this.toast.error("Internal Server Error");
                        } else {
                            this.toast.warning("Missing Required Info.");
                        }
                    },
                );
        } else {
            this.toast.warning("Missing Required Info.");
        }
    }

    openModal2(modal) {
        this.modalService.open(modal, { centered: true, size: "lg" });
    }
}
