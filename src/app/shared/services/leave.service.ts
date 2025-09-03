import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface LeaveApplication {
  id?: number;
  workerId: number;
  workerName?: string;
  agencyId: number;
  agencyName?: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  appliedDate?: string;
  approvedDate?: string;
  approverComments?: string;
  approvedBy?: number;
  approverName?: string;
}

export interface LeaveApplicationCreate {
  workerId: number;
  agencyId: number;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface LeaveApplicationSearch {
  workerId?: number;
  agencyId?: number;
  status?: string;
  startDateFrom?: string;
  startDateTo?: string;
  endDateFrom?: string;
  endDateTo?: string;
  appliedDateFrom?: string;
  appliedDateTo?: string;
  workerName?: string;
  agencyName?: string;
  page?: number;
  size?: number;
}

@Injectable({
  providedIn: 'root'
})
export class LeaveService {
  private apiUrl = `${environment.API_url}${environment.coreService}/api/v1/leave-applications`;

  constructor(private http: HttpClient) { }

  // Submit leave application (worker)
  submitLeaveApplication(application: LeaveApplicationCreate): Observable<LeaveApplication> {
    return this.http.post<LeaveApplication>(this.apiUrl, application);
  }

  // Get leave application by ID
  getLeaveApplicationById(id: number): Observable<LeaveApplication> {
    return this.http.get<LeaveApplication>(`${this.apiUrl}/${id}`);
  }

  // Get leave applications by worker
  getLeaveApplicationsByWorker(workerId: number): Observable<LeaveApplication[]> {
    return this.http.get<LeaveApplication[]>(`${this.apiUrl}/worker/${workerId}`);
  }

  // Get leave applications by agency (paginated)
  getLeaveApplicationsByAgency(agencyId: number, page: number = 0, size: number = 20, status?: string): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    
    if (status) {
      params = params.set('status', status);
    }

    return this.http.get<any>(`${this.apiUrl}/agency/${agencyId}`, { params });
  }

  // Get pending leave applications for agency
  getPendingLeaveApplications(agencyId: number): Observable<LeaveApplication[]> {
    return this.http.get<LeaveApplication[]>(`${this.apiUrl}/agency/${agencyId}/pending`);
  }

  // Approve leave application
  approveLeaveApplication(applicationId: number, comments?: string): Observable<LeaveApplication> {
    let params = new HttpParams();
    if (comments) {
      params = params.set('comments', comments);
    }
    return this.http.put<LeaveApplication>(`${this.apiUrl}/${applicationId}/approve`, null, { params });
  }

  // Reject leave application
  rejectLeaveApplication(applicationId: number, reason: string): Observable<LeaveApplication> {
    const params = new HttpParams().set('reason', reason);
    return this.http.put<LeaveApplication>(`${this.apiUrl}/${applicationId}/reject`, null, { params });
  }

  // Cancel leave application (worker)
  cancelLeaveApplication(applicationId: number): Observable<LeaveApplication> {
    return this.http.put<LeaveApplication>(`${this.apiUrl}/${applicationId}/cancel`, null);
  }

  // Get approved leave dates for worker
  getApprovedLeaveDates(workerId: number): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/worker/${workerId}/approved-dates`);
  }

  // Search leave applications
  searchLeaveApplications(searchCriteria: LeaveApplicationSearch): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/search`, searchCriteria);
  }

  // Delete leave application
  deleteLeaveApplication(applicationId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${applicationId}`);
  }
}
