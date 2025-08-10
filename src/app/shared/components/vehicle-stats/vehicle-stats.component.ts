import { CommonModule } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import AdminStatsService from '../../services/admin-stats.service';

@Component({
  selector: 'app-vehicle-stats',
  templateUrl: './vehicle-stats.component.html',
  styleUrl: './vehicle-stats.component.css',
  imports: [CommonModule],
})
export default class VehicleStatsComponent {
  adminStatsService = inject(AdminStatsService);

  getVehiclesSummary = this.adminStatsService.getVehiclesSummary;
  data = computed(() => this.getVehiclesSummary.value());
  error = computed(() => this.getVehiclesSummary.error());
  loading = computed(() => this.getVehiclesSummary.isLoading());

  vehiclesByTopAgency = computed(() => this.data()?.byAgency || []);
  vehiclesByMostBooked = computed(() => this.data()?.byBookings || []);
  vehiclesByStatus = computed(() => this.data()?.byStatus || []);
  vehiclesByBodyShape = computed(() => this.data()?.byType || []);

  vehicleStatsClasses = input('', { alias: 'class' });

  // Helper methods for calculating percentages and totals
  getTotalTopAgency(): number {
    return this.vehiclesByTopAgency().reduce(
      (total, item) => total + item.count,
      0
    );
  }

  getTotalMostBooked(): number {
    return this.vehiclesByMostBooked().reduce(
      (total, item) => total + item.count,
      0
    );
  }

  getTotalBodyShape(): number {
    return this.vehiclesByBodyShape().reduce(
      (total, item) => total + item.count,
      0
    );
  }

  getTotalStatus(): number {
    return this.vehiclesByStatus().reduce(
      (total, item) => total + item.count,
      0
    );
  }

  getTotalLocations(): number {
    return this.vehiclesByTopAgency().reduce(
      (total, item) => total + item.count,
      0
    );
  }

  getPercentage(count: number, total: number): number {
    return total > 0 ? (count / total) * 100 : 0;
  }
}
