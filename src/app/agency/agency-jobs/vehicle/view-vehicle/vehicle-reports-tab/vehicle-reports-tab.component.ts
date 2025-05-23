import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Chart, registerables } from 'chart.js';
import { VehicleBookingService } from 'src/app/shared/services/vehicle-booking.service';
import { ToastrService } from 'ngx-toastr';

Chart.register(...registerables);

@Component({
  selector: 'app-vehicle-reports-tab',
  templateUrl: './vehicle-reports-tab.component.html',
  styleUrls: ['./vehicle-reports-tab.component.css'],
  standalone: false
})
export class VehicleReportsTabComponent implements OnInit {
  @Input() job: any;
  @Input() tabindex: any;
  @Output() tabindexO = new EventEmitter<string>();

  // Charts
  bookingChart: any;
  revenueChart: any;
  
  // Report data
  monthlyBookings: any[] = [];
  monthlyRevenue: any[] = [];
  totalRevenue: number = 0;
  totalBookingDays: number = 0;
  utilizationRate: number = 0;
  averageBookingDuration: number = 0;
  
  // Date range for filtering
  startDate: string = '';
  endDate: string = '';
  
  // Loading state
  isLoading: boolean = false;

  constructor(
    private vehicleBookingService: VehicleBookingService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.loadReportData();
  }

  loadReportData(): void {
    if (!this.job || !this.job.id) {
      this.toastr.error('Vehicle information not available');
      return;
    }

    this.isLoading = true;

    // Set default date range to last 6 months if not specified
    if (!this.startDate || !this.endDate) {
      const today = new Date();
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(today.getMonth() - 6);
      
      this.startDate = sixMonthsAgo.toISOString().split('T')[0];
      this.endDate = today.toISOString().split('T')[0];
    }

    // Mock data for now - will be replaced with actual API calls
    this.generateMockData();
    this.renderCharts();
    this.calculateMetrics();
    
    this.isLoading = false;
  }

  generateMockData(): void {
    // Generate mock monthly booking data
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = new Date().getMonth();
    
    this.monthlyBookings = [];
    this.monthlyRevenue = [];
    
    // Generate data for the last 6 months
    for (let i = 5; i >= 0; i--) {
      const monthIndex = (currentMonth - i + 12) % 12;
      const bookingDays = Math.floor(Math.random() * 20) + 5; // Random between 5-25 days
      const revenue = bookingDays * (Math.floor(Math.random() * 50) + 50); // Random daily rate between $50-100
      
      this.monthlyBookings.push({
        month: months[monthIndex],
        days: bookingDays
      });
      
      this.monthlyRevenue.push({
        month: months[monthIndex],
        amount: revenue
      });
    }
  }

  calculateMetrics(): void {
    // Calculate total revenue
    this.totalRevenue = this.monthlyRevenue.reduce((sum, item) => sum + item.amount, 0);
    
    // Calculate total booking days
    this.totalBookingDays = this.monthlyBookings.reduce((sum, item) => sum + item.days, 0);
    
    // Calculate utilization rate (days booked / total available days in period)
    const totalDaysInPeriod = 180; // Approximately 6 months
    this.utilizationRate = (this.totalBookingDays / totalDaysInPeriod) * 100;
    
    // Calculate average booking duration (assuming we have booking count data)
    const estimatedBookingCount = Math.floor(this.totalBookingDays / 3); // Assuming average 3 days per booking
    this.averageBookingDuration = estimatedBookingCount > 0 ? this.totalBookingDays / estimatedBookingCount : 0;
  }

  renderCharts(): void {
    this.renderBookingChart();
    this.renderRevenueChart();
  }

  renderBookingChart(): void {
    // Destroy existing chart if it exists
    if (this.bookingChart) {
      this.bookingChart.destroy();
    }

    const ctx = document.getElementById('bookingChart') as HTMLCanvasElement;
    if (!ctx) return;

    this.bookingChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.monthlyBookings.map(item => item.month),
        datasets: [{
          label: 'Days Booked',
          data: this.monthlyBookings.map(item => item.days),
          backgroundColor: 'rgba(54, 162, 235, 0.6)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Number of Days'
            }
          },
          x: {
            title: {
              display: true,
              text: 'Month'
            }
          }
        }
      }
    });
  }

  renderRevenueChart(): void {
    // Destroy existing chart if it exists
    if (this.revenueChart) {
      this.revenueChart.destroy();
    }

    const ctx = document.getElementById('revenueChart') as HTMLCanvasElement;
    if (!ctx) return;

    this.revenueChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.monthlyRevenue.map(item => item.month),
        datasets: [{
          label: 'Revenue ($)',
          data: this.monthlyRevenue.map(item => item.amount),
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          borderColor: 'rgba(75, 192, 192, 1)',
          borderWidth: 2,
          tension: 0.3,
          fill: true
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Revenue ($)'
            }
          },
          x: {
            title: {
              display: true,
              text: 'Month'
            }
          }
        }
      }
    });
  }

  applyDateFilter(): void {
    this.loadReportData();
  }

  clearFilters(): void {
    this.startDate = '';
    this.endDate = '';
    this.loadReportData();
  }
}
