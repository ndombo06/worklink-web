import { Component, Input, ViewChild, TemplateRef } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-warning-icon',
  standalone: false,
  template: `
    <span
      *ngIf="shouldDisplayWarning()"
      [ngClass]="getIconClasses()"
      [title]="getTooltipText()"
      (click)="openWarningModal()"
    >
      <i class="fa fa-exclamation-triangle fa-lg"></i>
    </span>

    <!-- Warning Modal -->
    <ng-template #warningModal let-modal>
      <div class="modal-header" [ngClass]="getModalHeaderClasses()">
        <h5 class="modal-title">{{ getModalTitle() }}</h5>
      </div>
      <div class="modal-body">
        <p>
          <strong>Date Installed:</strong>
          {{ job?.dateInstalled | date: 'yyyy-MM-dd' }}
        </p>
        <p>
          <strong>Next Check Date:</strong>
          {{ job?.nextCheckDate | date: 'yyyy-MM-dd' }}
        </p>
        <p [ngClass]="getModalBodyClasses()">
          {{ getModalMessage() }}
        </p>
      </div>
      <div class="modal-footer bg-white">
        <button
          type="button"
          class="btn btn-success"
          (click)="modal.dismiss()"
        >
          Close
        </button>
      </div>
    </ng-template>
  `,
  styles: [`
    .pointer { cursor: pointer; }
    .text-warning { color: #ffc107; }
    .text-danger { color: #dc3545; }
    .ml-2 { margin-left: 0.5rem; }
  `],
})
export class WarningIconComponent {
  @Input() job: any;
  @Input() selectedTab: string = ''; // Add this input property

  @ViewChild('warningModal', { static: true })
  warningModal!: TemplateRef<any>;

  constructor(private modalService: NgbModal) {}

  /** Determines if the warning icon should be displayed */
  shouldDisplayWarning(): boolean {
    if (this.selectedTab === 'docs') {
      return this.hasExpiredDocs() || this.hasExpiringSoonDocs();
    } else if (this.selectedTab === 'inventory') {
      return this.hasExpiredInventory() || this.hasExpiringSoonInventory();
    }
    return false;
  }

  /** Checks if any document has expired */
  hasExpiredDocs(): boolean {
    return this.job?.documents?.some((doc: any) => this.isExpired(doc.expiryDate));
  }

  /** Checks if any document is expiring soon */
  hasExpiringSoonDocs(): boolean {
    return this.job?.documents?.some((doc: any) => this.isExpiringSoon(doc.expiryDate));
  }

  /** Checks if any inventory item has expired */
  hasExpiredInventory(): boolean {
    return this.job?.inventory?.some((item: any) => this.isExpired(item.nextCheckDate));
  }

  /** Checks if any inventory item is expiring soon */
  hasExpiringSoonInventory(): boolean {
    return this.job?.inventory?.some((item: any) => this.isExpiringSoon(item.nextCheckDate));
  }

  /** Checks if a given date is expired */
  isExpired(date: string): boolean {
    if (!date) return false;
    const checkDate = new Date(date);
    const today = new Date();
    return checkDate < today;
  }

  /** Checks if a given date is expiring within the next 30 days */
  isExpiringSoon(date: string): boolean {
    if (!date) return false;
    const today = new Date();
    const checkDate = new Date(date);
    const diffTime = checkDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 3600 * 24));
    return diffDays > 0 && diffDays <= 30;
  }

  /** Checks if there are any expired items (documents or inventory) */
  hasExpiredItems(): boolean {
    if (this.selectedTab === 'docs') {
      return this.hasExpiredDocs();
    } else if (this.selectedTab === 'inventory') {
      return this.hasExpiredInventory();
    }
    return false;
  }

  /** Checks if there are any items (documents or inventory) expiring soon */
  hasExpiringSoonItems(): boolean {
    if (this.selectedTab === 'docs') {
      return this.hasExpiringSoonDocs();
    } else if (this.selectedTab === 'inventory') {
      return this.hasExpiringSoonInventory();
    }
    return false;
  }

  /** Returns CSS classes for the icon based on expiration status */
  getIconClasses(): string {
    if (this.hasExpiredItems()) {
      return 'text-danger ml-2 pointer';
    }
    if (this.hasExpiringSoonItems()) {
      return 'text-warning ml-2 pointer';
    }
    return '';
  }

  /** Determines the item type based on the selected tab */
  getItemType(): string {
    return this.selectedTab === 'docs' ? 'document' : 'inventory';
  }

  /** Provides tooltip text for the icon */
  getTooltipText(): string {
    const itemLabel = this.getItemType();
    if (this.hasExpiredItems()) {
      return `${itemLabel} expired`;
    }
    if (this.hasExpiringSoonItems()) {
      return `${itemLabel} expiring soon`;
    }
    return '';
  }

  /** Opens the warning modal */
  openWarningModal() {
    this.modalService.open(this.warningModal);
  }

  /** Returns the modal title based on expiration status */
  getModalTitle(): string {
    const itemLabel = this.getItemType();
    if (this.hasExpiredItems()) {
      return `${itemLabel} Expired`;
    }
    if (this.hasExpiringSoonItems()) {
      return `${itemLabel} Expiry Warning`;
    }
    return '';
  }

  /** Returns CSS classes for the modal header */
  getModalHeaderClasses(): string {
    if (this.hasExpiredItems()) {
      return 'bg-danger text-white';
    }
    if (this.hasExpiringSoonItems()) {
      return 'bg-warning text-dark';
    }
    return '';
  }

  /** Returns CSS classes for the modal body message */
  getModalBodyClasses(): string {
    return this.hasExpiredItems() ? 'text-danger' : 'text-warning';
  }

  /** Provides the message displayed in the modal body */
  getModalMessage(): string {
    const itemLabel = this.getItemType();
    if (this.hasExpiredItems()) {
      return `This ${itemLabel} has expired!`;
    }
    if (this.hasExpiringSoonItems()) {
      return `This ${itemLabel} is expiring soon!`;
    }
    return '';
  }
}
