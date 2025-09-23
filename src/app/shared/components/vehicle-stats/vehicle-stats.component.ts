import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, input } from '@angular/core';
import StatsService from '../../services/stats.service';
import { DonutChartComponent } from '../chats/donut-chart/donut-chart.component';
import { StackedBarChatComponent } from '../chats/stacked-bar-chart/stacked-bar-chart.component';
import { AuthService } from '../../services/auth.service';
import { RouterLink } from '@angular/router';
import { environment } from 'src/environments/environment';
import { AssetService } from '../../services/asset.service';

@Component({
    selector: 'app-vehicle-stats',
    templateUrl: './vehicle-stats.component.html',
    styleUrl: './vehicle-stats.component.css',
    imports: [CommonModule, DonutChartComponent, StackedBarChatComponent, RouterLink],
})
export default class VehicleStatsComponent implements OnInit {
    authService = inject(AuthService)
    statsService = inject(StatsService);
    assetService = inject(AssetService);

    getVehiclesSummary = this.statsService.getVehiclesSummary;
    data = computed(() => this.getVehiclesSummary.value());
    error = computed(() => this.getVehiclesSummary.error());
    loading = computed(() => this.getVehiclesSummary.isLoading());

    vehiclesByTopAgency = computed(() => this.data()?.byAgency || []);
    vehiclesByMostBooked = computed(() => this.data()?.byBookings || []);
    vehiclesByStatus = computed(() => this.data()?.byStatus || []);
    vehiclesByBodyShape = computed(() => this.data()?.byType || []);

    vehicleStatsClasses = input('', { alias: 'class' });

    // Vehicles without rates (only relevant for car rental mode)
    isCarRental = environment.isCarRental;
    missingRates: any[] = [];
    loadingMissingRates = false;
    missingRatesError: any = null;

    ngOnInit(): void {
        if (!this.isCarRental) return;
        this.loadingMissingRates = true;
        let agencyId: number | undefined;
        try {
            const a = this.authService.getAgencyId?.();
            agencyId = a ? Number(a) : undefined;
        } catch {
            agencyId = undefined;
        }
        this.assetService.getVehiclesWithoutRates(agencyId).subscribe({
            next: (list) => {
                this.missingRates = Array.isArray(list) ? list : [];
                this.loadingMissingRates = false;
            },
            error: (err) => {
                this.missingRatesError = err;
                this.loadingMissingRates = false;
            },
        });
    }
}
