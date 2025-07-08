import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'src/environments/environment';
import { CurrencyService } from 'src/app/shared/services/currency.service';
import { ProfileCompletionModalComponent } from '../components/profile-completion-modal/profile-completion-modal.component';

@Component({
  selector: 'app-agency-home',
  templateUrl: environment.isCarRental? './agency-home.component.html': 'worklink-dashboard.component.html',
  styleUrls: ['./agency-home.component.css'],
  standalone: false,
})
export class AgencyHomeComponent implements OnInit {

  constructor(
    private modalService: NgbModal,
    private currencyService: CurrencyService
  ) {}

  ngOnInit(): void {
    this.checkProfileCompletion();
  }

  private checkProfileCompletion(): void {
    // Check if base currency is set in local storage
    const hasBaseCurrency = this.currencyService.hasBaseCurrency();
    
    if (!hasBaseCurrency) {
      // Base currency is not set, show profile completion modal
      this.showProfileCompletionModal();
    }
  }

  private showProfileCompletionModal(): void {
    const modalRef = this.modalService.open(ProfileCompletionModalComponent, {
      backdrop: 'static',
      keyboard: false,
      size: 'lg',
      centered: true
    });

    modalRef.result.then(
      (result) => {
        if (result === 'completed') {
          // Profile was completed successfully
          console.log('Profile completion successful');
        }
      },
      () => {
        // Modal was dismissed - no action needed since we check currency presence
        console.log('Profile completion modal dismissed');
      }
    );
  }
}
