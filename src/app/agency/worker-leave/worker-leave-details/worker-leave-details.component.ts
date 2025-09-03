import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LeaveService, LeaveApplication } from 'src/app/shared/services/leave.service';
import { ToastrService } from 'ngx-toastr';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TemplateRef } from '@angular/core';

@Component({
  selector: 'app-worker-leave-details',
  templateUrl: './worker-leave-details.component.html',
  styleUrls: ['./worker-leave-details.component.css'],
  standalone: false
})
export class WorkerLeaveDetailsComponent implements OnInit {

  application: LeaveApplication | null = null;
  loading = true;
  applicationId: number;

  approvalComments: string = '';
  rejectionReason: string = '';
  private activeModalRef?: NgbModalRef;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private leaveService: LeaveService,
    private toast: ToastrService,
    private modalService: NgbModal
  ) { }

  ngOnInit(): void {
    this.applicationId = parseInt(this.route.snapshot.paramMap.get('id')!);
    this.loadLeaveApplication();
  }

  loadLeaveApplication(): void {
    this.leaveService.getLeaveApplicationById(this.applicationId).subscribe({
      next: (application) => {
        this.application = application;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading leave application:', error);
        this.toast.error('Failed to load leave application details');
        this.loading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/agency/worker-leave']);
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'PENDING':
        return 'badge-warning';
      case 'APPROVED':
        return 'badge-success';
      case 'REJECTED':
        return 'badge-danger';
      case 'CANCELLED':
        return 'badge-secondary';
      default:
        return 'badge-light';
    }
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString();
  }

  formatDateTime(dateString: string): string {
    if (!dateString) return '';
    return new Date(dateString).toLocaleString();
  }

  getDaysCount(startDate: string, endDate: string): number {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }

  openApprovalModal(application: LeaveApplication, modalTemplate: TemplateRef<any>): void {
    this.approvalComments = '';
    this.activeModalRef = this.modalService.open(modalTemplate, { centered: true });
  }

  openRejectionModal(application: LeaveApplication, modalTemplate: TemplateRef<any>): void {
    this.rejectionReason = '';
    this.activeModalRef = this.modalService.open(modalTemplate, { centered: true });
  }

  approveApplication(): void {
    if (!this.application) return;
    this.leaveService.approveLeaveApplication(this.application.id!, this.approvalComments).subscribe({
      next: (updated) => {
        this.application = updated;
        this.toast.success('Leave application approved');
        this.activeModalRef?.close();
      },
      error: (err) => {
        console.error('Approve failed', err);
        this.toast.error('Failed to approve application');
      }
    });
  }

  rejectApplication(): void {
    if (!this.application) return;
    if (!this.rejectionReason || !this.rejectionReason.trim()) {
      this.toast.warning('Please provide a rejection reason');
      return;
    }
    this.leaveService.rejectLeaveApplication(this.application.id!, this.rejectionReason.trim()).subscribe({
      next: (updated) => {
        this.application = updated;
        this.toast.success('Leave application rejected');
        this.activeModalRef?.close();
      },
      error: (err) => {
        console.error('Reject failed', err);
        this.toast.error('Failed to reject application');
      }
    });
  }
}
