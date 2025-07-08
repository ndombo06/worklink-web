import { Component, OnInit } from '@angular/core';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { StorageService } from './../../../shared/services/storage.service';
import { VatRateService } from './../../../shared/services/vat-rate.service';
import { ToastrService } from 'ngx-toastr';
import { UntypedFormGroup, UntypedFormBuilder, Validators, UntypedFormControl, FormGroup } from '@angular/forms';
import { FileService } from '../../../shared/services/file.service';
import { HttpResponse } from '@angular/common/http';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';
import { CompressImageService } from 'src/app/shared/utilities/compress-image';
import { take } from 'rxjs/operators';
import { AuthService } from 'src/app/shared/services/auth.service';

@Component({
    selector: 'app-config-account',
    templateUrl: './config-account.component.html',
    styleUrls: ['./config-account.component.css'],
    standalone: false
})

export class ConfigAccountComponent implements OnInit {

    vatForm: UntypedFormGroup;
    bankForm: UntypedFormGroup;
    currentRate: any;
    profilePic = environment.API_url + environment.coreService + "/tina/worklink/agency/" + localStorage.getItem('agentId') + "/profile.png";
    agencyId: string;
    toogle = new UntypedFormControl('', []);
    newToogleValue: any;
    settings: any;
    loading: boolean = true;
    selectedagency: any;
    agencyLogo: any;
    agency: any;
    baseUrl: string;
    edit = false;
    edit2 = false;
    phoneValidationError: string | null = null;



    constructor(
        private agencyService: AgencyService,
        private fileService: FileService,
        private toast: ToastrService,
        private fb: UntypedFormBuilder,
        private modalService: NgbModal,
        private storageService: StorageService,
        private authService: AuthService,
        private compressImage: CompressImageService

    ) {

        this.bankForm = this.fb.group({
            accountName: ['', Validators.required],
            accountNumber: ['', Validators.required],
            account1: ['', Validators.required],
            account2: ['', Validators.required],
            account3: ['', Validators.required],
            sortCode: ['', Validators.required],
            code1: ['', Validators.required],
            code2: ['', Validators.required],
            code3: ['', Validators.required],
            businessAddress: ['', Validators.required],
            phoneNumber: ['', Validators.required] // This will now receive E.164 format from phone-input
        });

    }

    toggleEdit() {
        this.edit = !this.edit;
    }
    public userType: string;

    ngOnInit(): void {
        this.agencyId = this.storageService.decrypt(localStorage.getItem('agentId'));
        this.baseUrl = environment.baseUrl;

        this.getAgency();

        this.getAgencySettings();

        this.toogle.valueChanges.subscribe(newToogleValue => {
            console.log("toogleValue", newToogleValue);
            this.newToogleValue = newToogleValue
        });

        this.vatForm = this.fb.group({
            agencyId: ['', Validators.required],
            chargeVat: ['', Validators.required],
            vatPercentage: ['', Validators.required]
        });
        // this.getVatRate();
        this.agencyId = this.storageService.decrypt(localStorage.getItem('agentId'))

    }

    sendSettings(form: UntypedFormGroup) {
        this.createAgencySettings(form);

    }

    createAgencySettings(form: UntypedFormGroup) {
        console.log(form.value)
        this.agencyService.createAgencySettings(form.value).subscribe(
            data => {
                console.table(data);

                this.toast.success('VAT Rate Added Successfully');

            },
            err => {

                if (err.status == 0) {
                    this.toast.error('Network Connection Failure');
                }
                else if (err.error?.message) {
                    this.toast.error(err.error.message);
                } else if (err.status == 500) {
                    this.toast.error('Internal Server Error')
                }

            }
        );


    }

    updateAgencySettings(form: UntypedFormGroup) {
        console.log(form.value)
        this.agencyService.updateAgencySettings(form.value, this.settings.id).subscribe(
            data => {
                console.table(data);

                this.toast.success('VAT Rate Added Successfully');

            },
            err => {

                if (err.status == 0) {
                    this.toast.error('Network Connection Failure');
                }
                else if (err.error?.message) {
                    this.toast.error(err.error.message);
                } else if (err.status == 500) {
                    this.toast.error('Internal Server Error')
                }

            }
        );


    }

    updateAgencyBankingDetails(form: UntypedFormGroup) {

        form.patchValue({
            sortCode: form.value.account1 + "-" + form.value.account2 + "-" + form.value.account3,
            accountNumber: form.value.code1 + "-" + form.value.code2 + "-" + form.value.code3
        });

        console.log(form);
        if (form.valid) {
            this.agencyService.updateAgencyBankingDetails(form.value, this.agencyId).subscribe(
                data => {

                    this.toast.success('Bank details updated');
                    this.ngOnInit();

                },
                err => {

                    if (err.status == 0) {
                        this.toast.error('Network Connection Failure');
                    }
                    else if (err.error?.message) {
                        this.toast.error(err.error.message);
                    } else if (err.status == 500) {
                        this.toast.error('Internal Server Error')
                    }
                    else {
                        this.toast.error('Request Failed: ' + err.status);
                    }
                }
            );

        } else {
            this.toast.warning('Missing required info');

        }

    }

    getAgencySettings() {
        this.agencyService.getAgencySettings(this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
            data => {
                // console.table(data);
                if (data) {
                    this.settings = data;
                    this.newToogleValue = this.settings.chargeVat;
                    this.currentRate = this.settings.vatPercentage;
                    this.loading = false;
                } else {
                    this.currentRate = 0;
                    this.loading = false;
                }
            },
            err => {

                if (err.status == 0) {
                    this.toast.error('Network Connection Failure');
                }
                else if (err.error?.message) {
                    this.toast.error(err.error.message);
                } else if (err.status == 500) {
                    this.toast.error('Internal Server Error')
                }

            }
        );
    }

    onChange(event) {
        let image: File = event.target.files[0]
        console.log(`Image size before compressed: ${image.size} bytes.`)
        this.compressImage.compress(image)
            .pipe(take(1))
            .subscribe(compressedImage => {
                console.log(`Image size after compressed: ${compressedImage.size} bytes.`)
                this.agencyLogo = compressedImage;
            })
    }

    uploadLogo() {
        this.fileService.agencyUploadLogo(this.agencyLogo, this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
            event => {
                if (event instanceof HttpResponse) {

                };
                this.toast.info("Sucessfully uploaded.");
                this.modalService.dismissAll();

                this.ngOnInit();
            }
        );
    }

    onPhoneValidationChange(validationState: any): void {
        this.phoneValidationError = validationState.errorMessage || null;
    }

    createSettings(form: FormGroup) {
        if (form.valid) {
            console.log(form.value); // phoneNumber will now contain E.164 format like "+263772111222"
            // Add logic to save the form data
            this.updateAgencyBankingDetails(form);
        } else {
            this.toast.warning('Please add the required information');
        }
    }

    getAgency() {
        this.agencyService.getAgencyById(this.storageService.decrypt(localStorage.getItem('agentId'))).subscribe(
            data => {
                this.agency = data;

                this.bankForm = this.fb.group({
                    accountName: [data.bankDetails?.accountName, Validators.required],
                    accountNumber: [data.bankDetails?.accountNumber, Validators.required],
                    sortCode: [data.bankDetails?.sortCode, Validators.required],
                    code1: [data.bankDetails?.accountNumber.split("-")[0], Validators.required],
                    code2: [data.bankDetails?.accountNumber.split("-")[1], Validators.required],
                    code3: [data.bankDetails?.accountNumber.split("-")[2], Validators.required],
                    account1: [data.bankDetails?.sortCode.split("-")[0], Validators.required],
                    account2: [data.bankDetails?.sortCode.split("-")[1], Validators.required],
                    account3: [data.bankDetails?.sortCode.split("-")[2], Validators.required],
                    businessAddress: [data.businessAddress, Validators.required],
                    phoneNumber: [data.phoneNumber, Validators.required] // This will auto-populate the phone-input component
                });

                console.log(data);
            },
            err => {
                if (err.status == 0) {
                    this.toast.error('Network Connection Failure');
                } else if (err.error?.message) {
                    this.toast.error(err.error.message);
                } else if (err.error?.error?.message) {
                    this.toast.error(err.error.error.message);
                } else if (err.status == 500) {
                    this.toast.error('Internal Server Error');
                }
            }
        );
    }

}
