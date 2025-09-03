import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { LeaveService, LeaveApplication } from 'src/app/shared/services/leave.service';
import { StorageService } from 'src/app/shared/services/storage.service';

@Component({
  selector: 'app-worker-leave-list',
  templateUrl: './worker-leave-list.component.html',
  styleUrls: ['./worker-leave-list.component.css'],
  standalone: false
})
export class WorkerLeaveListComponent implements OnInit {
  
  leaveApplications: LeaveApplication[] = [];
  filteredApplications: LeaveApplication[] = [];
  selectedApplication: LeaveApplication | null = null;
  
  // Pagination
  page = 1;
  pageSize = 20;
  totalItems = 0;
  showin = 0;
  first: boolean = true;
  last: boolean = false;
  
  // Filters
  statusFilter: string = '';
  searchTerm: string = '';
  dateFromFilter: string = '';
  dateToFilter: string = '';
  
  agencyId: number;
  
  // Forms
  approvalForm: UntypedFormGroup;
  rejectionForm: UntypedFormGroup;
  
  constructor(
    private leaveService: LeaveService,
    private storageService: StorageService,
    private modalService: NgbModal,
    private toast: ToastrService,
    private fb: UntypedFormBuilder
  ) {
    this.initializeForms();
  }

  ngOnInit(): void {
    this.agencyId = parseInt(this.storageService.decrypt(localStorage.getItem('agentId')));
    this.loadLeaveApplications();
  }

  initializeForms(): void {
    this.approvalForm = this.fb.group({
      comments: ['']
    });
    
    this.rejectionForm = this.fb.group({
      reason: ['']
    });
  }

  loadLeaveApplications(): void {
    this.leaveService.getLeaveApplicationsByAgency(
      this.agencyId, 
      this.page - 1, 
      this.pageSize, 
      this.statusFilter || undefined
    ).subscribe({
      next: (data) => {
        this.totalItems = data.totalElements;
        this.first = data.first;
        this.last = data.last;
        
        if (this.page * this.pageSize > data.totalElements) {
          this.showin = data.totalElements;
        } else {
          this.showin = this.page * this.pageSize;
        }
        
        this.leaveApplications = data.content || [];
        this.applyFilters();
      },
      error: (error) => {
        console.error('Error loading leave applications:', error);
        this.toast.error('Failed to load leave applications');
      }
    });
  }

  applyFilters(): void {
    this.filteredApplications = this.leaveApplications.filter(app => {
      const matchesSearch = !this.searchTerm || 
        (app.workerName && app.workerName.toLowerCase().includes(this.searchTerm.toLowerCase())) ||
        app.reason.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      const matchesDateFrom = !this.dateFromFilter || 
        new Date(app.startDate) >= new Date(this.dateFromFilter);
      
      const matchesDateTo = !this.dateToFilter || 
        new Date(app.endDate) <= new Date(this.dateToFilter);
      
      return matchesSearch && matchesDateFrom && matchesDateTo;
    });
  }

  onFilterChange(): void {
    this.applyFilters();
  }

  onStatusFilterChange(): void {
    this.page = 1;
    this.loadLeaveApplications();
  }

  handlePageChange(event: string): void {
    if (event === 'next' && !this.last) {
      this.page += 1;
    } else if (event === 'prev' && this.page > 1) {
      this.page -= 1;
    }
    this.loadLeaveApplications();
  }

  openApprovalModal(application: LeaveApplication, modal: any): void {
    this.selectedApplication = application;
    this.approvalForm.reset();
    this.modalService.open(modal, { centered: true, size: 'md' });
  }

  openRejectionModal(application: LeaveApplication, modal: any): void {
    this.selectedApplication = application;
    this.rejectionForm.reset();
    this.modalService.open(modal, { centered: true, size: 'md' });
  }

  approveLeaveApplication(): void {
    if (!this.selectedApplication) return;
    
    const comments = this.approvalForm.get('comments')?.value;
    
    this.leaveService.approveLeaveApplication(this.selectedApplication.id!, comments).subscribe({
      next: (updatedApplication) => {
        this.toast.success('Leave application approved successfully');
        this.modalService.dismissAll();
        this.loadLeaveApplications();
      },
      error: (error) => {
        console.error('Error approving leave application:', error);
        this.toast.error('Failed to approve leave application');
      }
    });
  }

  rejectLeaveApplication(): void {
    if (!this.selectedApplication) return;
    
    const reason = this.rejectionForm.get('reason')?.value;
    if (!reason) {
      this.toast.warning('Please provide a reason for rejection');
      return;
    }
    
    this.leaveService.rejectLeaveApplication(this.selectedApplication.id!, reason).subscribe({
      next: (updatedApplication) => {
        this.toast.success('Leave application rejected');
        this.modalService.dismissAll();
        this.loadLeaveApplications();
      },
      error: (error) => {
        console.error('Error rejecting leave application:', error);
        this.toast.error('Failed to reject leave application');
      }
    });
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

  getDaysCount(startDate: string, endDate: string): number {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }

  canApproveOrReject(application: LeaveApplication): boolean {
    return application.status === 'PENDING';
  }
}
