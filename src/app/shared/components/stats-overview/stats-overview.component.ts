import { Component, computed, effect, inject, input } from '@angular/core';
import AdminStatsService from '../../services/admin-stats.service';
import { CommonModule } from '@angular/common';
import SkeletonComponent from '../skeleton.component';

@Component({
  selector: 'app-stats-overview',
  templateUrl: './stats-overview.component.html',
  styleUrl: './stats-overview.component.css',
  imports: [CommonModule, SkeletonComponent],
})
export default class StatsOverviewComponent {
  adminStatsService = inject(AdminStatsService);
  statsOverview = this.adminStatsService.getOverview;

  statsOverviewClasses = input('', {
    alias: 'class',
  });

  data = computed(() => this.statsOverview.value());
  loading = computed(() => this.statsOverview.isLoading());
  error = computed(() => this.statsOverview.error());
}
