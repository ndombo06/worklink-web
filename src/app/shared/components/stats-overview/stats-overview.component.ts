import { Component, computed, inject, input } from '@angular/core';
import StatsService from '../../services/stats.service';
import { CommonModule } from '@angular/common';
import SkeletonComponent from '../skeleton.component';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-stats-overview',
    templateUrl: './stats-overview.component.html',
    styleUrl: './stats-overview.component.css',
    imports: [CommonModule, SkeletonComponent],
})
export default class StatsOverviewComponent {
    authService = inject(AuthService);

    statsService = inject(StatsService);
    statsOverview = this.statsService.getOverview;

    statsOverviewClasses = input('', {
        alias: 'class',
    });

    data = computed(() => this.statsOverview.value());
    loading = computed(() => this.statsOverview.isLoading());
    error = computed(() => this.statsOverview.error());
}
