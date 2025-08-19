import { Component, effect, inject, OnInit } from '@angular/core';
import StatsService from 'src/app/shared/services/stats.service';
import { StatisticsService } from 'src/app/shared/services/statistics.service';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-admin-home',
    templateUrl: !environment.isCarRental
        ? './admin-home.component.html'
        : './admin-home-karlink.component.html',
    styleUrls: ['./admin-home.component.css'],
    standalone: false,
})
export class AdminHomeComponent implements OnInit {
    stats: any;
    constructor(private adminService: StatisticsService) { }

    ngOnInit(): void {
        if (!environment.isCarRental) {
            this.getStats();
        }
    }

    getStats() {
        this.adminService.adminDashboardStatistics().subscribe((data) => {
            this.stats = data;
        });
    }
}
