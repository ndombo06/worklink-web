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
    phoneValidationError = signal<string | null>(null);

    // Form controls using signals
    companyNameControl = new FormControl('', [Validators.required]);
    phoneControl = new FormControl('', [Validators.required]);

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
}
