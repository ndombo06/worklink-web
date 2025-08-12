import { CommonModule } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import AdminStatsService from '../../services/admin-stats.service';
import { DonutChartComponent } from '../chats/donut-chart/donut-chart.component';
import { StackedBarChatComponent } from '../chats/stacked-bar-chart/stacked-bar-chart.component';

@Component({
  selector: 'app-vehicle-stats',
  templateUrl: './vehicle-stats.component.html',
  styleUrl: './vehicle-stats.component.css',
  imports: [CommonModule, DonutChartComponent, StackedBarChatComponent],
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
}
