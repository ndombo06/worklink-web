import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormBuilder, FormGroup } from '@angular/forms';
import { LeaveService } from '../../shared/services/leave.service';
import { WorkerService } from '../../shared/services/worker.service';

interface Worker {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

interface LeaveApplication {
  id: number;
  workerId: number;
  workerName: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
}

interface CalendarDay {
  date: Date;
  isLeaveDay: boolean;
  isWeekend: boolean;
  isToday: boolean;
  leaveApplications: LeaveApplication[];
}

@Component({
  selector: 'app-worker-availability',
  templateUrl: './worker-availability.component.html',
  styleUrls: ['./worker-availability.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule]
})
export class WorkerAvailabilityComponent implements OnInit {
  filterForm: FormGroup;
  workers: Worker[] = [];
  selectedWorker: Worker | null = null;
  leaveApplications: LeaveApplication[] = [];
  calendarDays: CalendarDay[] = [];
  currentMonth: Date = new Date();
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private leaveService: LeaveService,
    private workerService: WorkerService
  ) {
    this.filterForm = this.fb.group({
      workerId: ['']
    });
  }

  ngOnInit(): void {
    this.loadWorkers();
    this.generateCalendar();
  }

  async loadWorkers(): Promise<void> {
    try {
      this.isLoading = true;
      // Get workers associated with this agency
      const response = await this.workerService.getPaginatedWorkers(0, 1000).toPromise();
      this.workers = response?.content || [];
    } catch (error) {
      console.error('Error loading workers:', error);
    } finally {
      this.isLoading = false;
    }
  }

  async onWorkerSelect(): Promise<void> {
    const workerId = this.filterForm.get('workerId')?.value;
    if (workerId) {
      this.selectedWorker = this.workers.find(w => w.id === parseInt(workerId)) || null;
      await this.loadWorkerLeaveData();
    } else {
      this.selectedWorker = null;
      this.leaveApplications = [];
      this.generateCalendar();
    }
  }

  async loadWorkerLeaveData(): Promise<void> {
    if (!this.selectedWorker) return;

    try {
      this.isLoading = true;
      const response = await this.leaveService.getLeaveApplicationsByWorker(this.selectedWorker.id).toPromise();
      
      this.leaveApplications = (response || []).filter((app: any) => app.status === 'APPROVED').map((app: any) => ({
        id: app.id,
        workerId: app.workerId,
        workerName: app.workerName || `Worker ${app.workerId}`,
        startDate: app.startDate,
        endDate: app.endDate,
        reason: app.reason,
        status: app.status
      }));

      this.generateCalendar();
    } catch (error) {
      console.error('Error loading worker leave data:', error);
    } finally {
      this.isLoading = false;
    }
  }

  generateCalendar(): void {
    const year = this.currentMonth.getFullYear();
    const month = this.currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    this.calendarDays = [];
    const current = new Date(startDate);

    // Generate 6 weeks of calendar days
    for (let week = 0; week < 6; week++) {
      for (let day = 0; day < 7; day++) {
        const date = new Date(current);
        const isLeaveDay = this.isDateLeaveDay(date);
        const leaveApps = this.getLeaveApplicationsForDate(date);

        this.calendarDays.push({
          date: date,
          isLeaveDay: isLeaveDay,
          isWeekend: date.getDay() === 0 || date.getDay() === 6,
          isToday: this.isToday(date),
          leaveApplications: leaveApps
        });

        current.setDate(current.getDate() + 1);
      }
    }
  }

  isDateLeaveDay(date: Date): boolean {
    return this.leaveApplications.some(app => {
      const startDate = new Date(app.startDate);
      const endDate = new Date(app.endDate);
      return date >= startDate && date <= endDate;
    });
  }

  getLeaveApplicationsForDate(date: Date): LeaveApplication[] {
    return this.leaveApplications.filter(app => {
      const startDate = new Date(app.startDate);
      const endDate = new Date(app.endDate);
      return date >= startDate && date <= endDate;
    });
  }

  isToday(date: Date): boolean {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  }

  isCurrentMonth(date: Date): boolean {
    return date.getMonth() === this.currentMonth.getMonth() &&
           date.getFullYear() === this.currentMonth.getFullYear();
  }

  previousMonth(): void {
    this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() - 1, 1);
    this.generateCalendar();
  }

  nextMonth(): void {
    this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() + 1, 1);
    this.generateCalendar();
  }

  getMonthYearString(): string {
    return this.currentMonth.toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });
  }

  getDayNames(): string[] {
    return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  }

  getLeaveTooltip(leaveApplications: LeaveApplication[]): string {
    return leaveApplications.map(app => 
      `${app.reason} (${new Date(app.startDate).toLocaleDateString()} - ${new Date(app.endDate).toLocaleDateString()})`
    ).join('; ');
  }
}
