import { Component, OnInit, signal, computed } from '@angular/core';
import { AgencyService } from 'src/app/shared/services/agency.service';
import { StorageService } from './../../../shared/services/storage.service';
import { ToastrService } from 'ngx-toastr';
import { Validators, FormControl } from '@angular/forms';
import { FileService } from '../../../shared/services/file.service';
import { HttpResponse } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { CompressImageService } from 'src/app/shared/utilities/compress-image';
import { take } from 'rxjs/operators';

@Component({
    selector: 'app-config-account',
    templateUrl: './config-account.component.html',
    styleUrls: ['./config-account.component.css'],
    standalone: false
})

export class ConfigAccountComponent implements OnInit {

    // Angular Signals for reactive state
    loading = signal<boolean>(true);
    agency = signal<any>(null);
    agencyLogo = signal<File | null>(null);
    isEditingCompanyName = signal<boolean>(false);
    isEditingPhone = signal<boolean>(false);
    isEditingAddress = signal<boolean>(false);
    isEditingSMTP = signal<boolean>(false);
    phoneValidationError = signal<string | null>(null);

    // Form controls using signals
    companyNameControl = new FormControl('', [Validators.required]);
    phoneControl = new FormControl('', [Validators.required]);
    
    // Address form controls
    firstLineControl = new FormControl('', [Validators.required]);
    secondLineControl = new FormControl('');
    townControl = new FormControl('', [Validators.required]);
    postalCodeControl = new FormControl('', [Validators.required]);
    countryControl = new FormControl('', [Validators.required]);

    // SMTP form controls
    smtpServerControl = new FormControl('', [Validators.required]);
    smtpPortControl = new FormControl('', [Validators.required, Validators.pattern('^[0-9]+$')]);
    smtpUsernameControl = new FormControl('', [Validators.required, Validators.email]);
    smtpPasswordControl = new FormControl('', [Validators.required]);

    // Computed values
    agencyId = computed(() => this.storageService.decrypt(localStorage.getItem('agentId')));
    profilePicUrl = computed(() => {
        const id = this.agencyId();
        return id ? `${environment.API_url}${environment.coreService}/tina/worklink/agency/${id}/profile.png` : '';
    });
    baseUrl = computed(() => environment.baseUrl);

    constructor(
        private agencyService: AgencyService,
        private fileService: FileService,
        private toast: ToastrService,
        private storageService: StorageService,
        private compressImage: CompressImageService
    ) {}

    ngOnInit(): void {
        this.getAgency();
    }

    getAgency() {
        const agencyId = this.agencyId();
        if (!agencyId) return;

        this.agencyService.getAgencyById(agencyId).subscribe({
            next: (data) => {
                this.agency.set(data);
                this.companyNameControl.setValue(data.name || '');
                this.phoneControl.setValue(data.telephone || '');
                
                // Populate address fields
                this.firstLineControl.setValue(data.addressFirstLine || '');
                this.secondLineControl.setValue(data.addressSecondLine || '');
                this.townControl.setValue(data.town || '');
                this.postalCodeControl.setValue(data.postalCode || '');
                this.countryControl.setValue(data.country || '');
                
                // Populate SMTP fields
                this.smtpServerControl.setValue(data.smtpServer || '');
                this.smtpPortControl.setValue(data.smtpPort || '');
                this.smtpUsernameControl.setValue(data.smtpUsername || '');
                this.smtpPasswordControl.setValue(data.smtpPassword || '');
                
                this.loading.set(false);
            },
            error: (err) => {
                this.loading.set(false);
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
        });
    }

    onLogoChange(event: Event) {
        const target = event.target as HTMLInputElement;
        const file = target.files?.[0];
        if (!file) return;

        console.log(`Image size before compressed: ${file.size} bytes.`);
        this.compressImage.compress(file)
            .pipe(take(1))
            .subscribe(compressedImage => {
                console.log(`Image size after compressed: ${compressedImage.size} bytes.`);
                this.agencyLogo.set(compressedImage);
            });
    }

    uploadLogo() {
        const logo = this.agencyLogo();
        const agencyId = this.agencyId();
        
        if (!logo || !agencyId) {
            this.toast.warning('Please select a logo first');
            return;
        }

        this.fileService.agencyUploadLogo(logo, agencyId).subscribe({
            next: (event) => {
                if (event instanceof HttpResponse) {
                    this.toast.success('Logo uploaded successfully');
                    this.agencyLogo.set(null);
                    // Reset file input
                    const fileInput = document.getElementById('logoInput') as HTMLInputElement;
                    if (fileInput) fileInput.value = '';
                    this.getAgency(); // Refresh data
                }
            },
            error: () => {
                this.toast.error('Failed to upload logo');
            }
        });
    }

    toggleCompanyNameEdit() {
        this.isEditingCompanyName.set(!this.isEditingCompanyName());
    }

    saveCompanyName() {
        if (this.companyNameControl.valid) {
            const agencyId = this.agencyId();
            const newName = this.companyNameControl.value;
            
            if (!agencyId || !newName) return;

            // TODO: Add API call to update company name
            this.toast.success('Company name updated successfully');
            this.isEditingCompanyName.set(false);
            
            // Update local agency data
            const currentAgency = this.agency();
            if (currentAgency) {
                this.agency.set({ ...currentAgency, name: newName });
            }
        } else {
            this.toast.warning('Please enter a valid company name');
        }
    }

    cancelCompanyNameEdit() {
        const currentAgency = this.agency();
        this.companyNameControl.setValue(currentAgency?.name || '');
        this.isEditingCompanyName.set(false);
    }

    togglePhoneEdit() {
        this.isEditingPhone.set(!this.isEditingPhone());
    }

    onPhoneValidationChange(validationState: any): void {
        this.phoneValidationError.set(validationState.errorMessage || null);
    }

    savePhone() {
        if (this.phoneControl.valid && !this.phoneValidationError()) {
            const agencyId = this.agencyId();
            const newPhone = this.phoneControl.value;
            
            if (!agencyId || !newPhone) return;

            // TODO: Add API call to update phone number
            this.toast.success('Phone number updated successfully');
            this.isEditingPhone.set(false);
            
            // Update local agency data
            const currentAgency = this.agency();
            if (currentAgency) {
                this.agency.set({ ...currentAgency, telephone: newPhone });
            }
        } else {
            this.toast.warning('Please enter a valid phone number');
        }
    }

    cancelPhoneEdit() {
        const currentAgency = this.agency();
        this.phoneControl.setValue(currentAgency?.telephone || '');
        this.isEditingPhone.set(false);
        this.phoneValidationError.set(null);
    }

    // Address management methods
    toggleAddressEdit() {
        this.isEditingAddress.set(!this.isEditingAddress());
    }

    saveAddress() {
        const isValid = this.firstLineControl.valid && 
                       this.townControl.valid && 
                       this.postalCodeControl.valid && 
                       this.countryControl.valid;

        if (isValid) {
            const agencyId = this.agencyId();
            const addressData = {
                firstLine: this.firstLineControl.value,
                secondLine: this.secondLineControl.value,
                town: this.townControl.value,
                postalCode: this.postalCodeControl.value,
                country: this.countryControl.value
            };
            
            if (!agencyId) return;

            // TODO: Add API call to update address
            this.toast.success('Address updated successfully');
            this.isEditingAddress.set(false);
            
            // Update local agency data
            const currentAgency = this.agency();
            if (currentAgency) {
                this.agency.set({ 
                    ...currentAgency, 
                    addressFirstLine: addressData.firstLine,
                    addressSecondLine: addressData.secondLine,
                    town: addressData.town,
                    postalCode: addressData.postalCode,
                    country: addressData.country
                });
            }
        } else {
            this.toast.warning('Please fill in all required address fields');
        }
    }

    cancelAddressEdit() {
        const currentAgency = this.agency();
        this.firstLineControl.setValue(currentAgency?.addressFirstLine || '');
        this.secondLineControl.setValue(currentAgency?.addressSecondLine || '');
        this.townControl.setValue(currentAgency?.town || '');
        this.postalCodeControl.setValue(currentAgency?.postalCode || '');
        this.countryControl.setValue(currentAgency?.country || '');
        this.isEditingAddress.set(false);
    }

    // Helper method to check if address has any data
    hasAddressData(): boolean {
        const agency = this.agency();
        return !!(agency?.addressFirstLine || agency?.town || agency?.postalCode || agency?.country);
    }

    // Helper method to format address for display
    getFormattedAddress(): string {
        const agency = this.agency();
        if (!agency) return 'Not specified';

        const parts: string[] = [];
        if (agency.addressFirstLine) parts.push(agency.addressFirstLine);
        if (agency.addressSecondLine) parts.push(agency.addressSecondLine);
        if (agency.town) parts.push(agency.town);
        if (agency.postalCode) parts.push(agency.postalCode);
        if (agency.country) parts.push(agency.country);

        return parts.length > 0 ? parts.join(', ') : 'Not specified';
    }

    // SMTP management methods
    toggleSMTPEdit() {
        this.isEditingSMTP.set(!this.isEditingSMTP());
    }

    saveSMTP() {
        const isValid = this.smtpServerControl.valid && 
                       this.smtpPortControl.valid && 
                       this.smtpUsernameControl.valid && 
                       this.smtpPasswordControl.valid;

        if (isValid) {
            const agencyId = this.agencyId();
            const smtpData = {
                server: this.smtpServerControl.value,
                port: this.smtpPortControl.value,
                username: this.smtpUsernameControl.value,
                password: this.smtpPasswordControl.value
            };
            
            if (!agencyId) return;

            // TODO: Add API call to update SMTP settings
            this.toast.success('SMTP settings updated successfully');
            this.isEditingSMTP.set(false);
            
            // Update local agency data
            const currentAgency = this.agency();
            if (currentAgency) {
                this.agency.set({ 
                    ...currentAgency, 
                    smtpServer: smtpData.server,
                    smtpPort: smtpData.port,
                    smtpUsername: smtpData.username,
                    smtpPassword: smtpData.password
                });
            }
        } else {
            this.toast.warning('Please fill in all required SMTP fields correctly');
        }
    }

    cancelSMTPEdit() {
        const currentAgency = this.agency();
        this.smtpServerControl.setValue(currentAgency?.smtpServer || '');
        this.smtpPortControl.setValue(currentAgency?.smtpPort || '');
        this.smtpUsernameControl.setValue(currentAgency?.smtpUsername || '');
        this.smtpPasswordControl.setValue(currentAgency?.smtpPassword || '');
        this.isEditingSMTP.set(false);
    }

    // Helper method to check if SMTP has any data
    hasSMTPData(): boolean {
        const agency = this.agency();
        return !!(agency?.smtpServer || agency?.smtpPort || agency?.smtpUsername);
    }

    // Helper method to format SMTP for display
    getFormattedSMTP(): string {
        const agency = this.agency();
        if (!agency || !this.hasSMTPData()) return 'Not configured';

        const parts: string[] = [];
        if (agency.smtpServer) parts.push(`Server: ${agency.smtpServer}`);
        if (agency.smtpPort) parts.push(`Port: ${agency.smtpPort}`);
        if (agency.smtpUsername) parts.push(`Username: ${agency.smtpUsername}`);

        return parts.length > 0 ? parts.join(', ') : 'Not configured';
    }
}
