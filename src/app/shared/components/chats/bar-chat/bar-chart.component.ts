import { Component, computed, input, ViewChild } from '@angular/core';
import {
    ApexAxisChartSeries,
    ApexChart,
    ChartComponent,
    ApexDataLabels,
    ApexPlotOptions,
    ApexYAxis,
    ApexLegend,
    ApexStroke,
    ApexXAxis,
    ApexFill,
    ApexTooltip,
    NgApexchartsModule,
} from 'ng-apexcharts';
import {
    FormattedGraphDataPoint,
    GraphDataPoint,
    StatsMetric,
    StatsTimeframe,
} from 'src/app/shared/types/api';
import { formatTimestampLabel } from 'src/app/shared/util/stats-utils';

export type ChartOptions = {
    series: ApexAxisChartSeries;
    chart: ApexChart;
    dataLabels: ApexDataLabels;
    plotOptions: ApexPlotOptions;
    yaxis: ApexYAxis;
    xaxis: ApexXAxis;
    fill: ApexFill;
    tooltip: ApexTooltip;
    stroke: ApexStroke;
    legend: ApexLegend;
};

type ChartData = {
    categories: string[];
    series: { name: string; data: number[] }[];
};

@Component({
    selector: 'app-bar-chart',
    templateUrl: './bar-chart.component.html',
    styleUrls: ['./bar-chart.component.css'],
    imports: [NgApexchartsModule],
})
export class BarChartComponent {
    @ViewChild('bar-chart') chart: ChartComponent;

    data = input<GraphDataPoint[]>();
    selectedMetric = input<StatsMetric>('count');
    selectedTimeframe = input<StatsTimeframe>('last_30_days');
    barChartData = computed<ChartData>(() => this.prepareDataForChat());

    public chartOptions = computed<Partial<ChartOptions>>(() => {
        const chartData = this.barChartData();
        const isRevenue = this.selectedMetric() === 'revenue';

        return {
            series: chartData.series,
            chart: {
                type: 'bar',
                height: 400,
            },
            plotOptions: {
                bar: {
                    horizontal: false,
                    columnWidth: '55%',
                },
            },
            dataLabels: {
                enabled: false,
            },
            stroke: {
                show: true,
                width: 2,
                colors: ['transparent'],
            },
            xaxis: {
                categories: chartData.categories,
            },
            yaxis: {
                title: {
                    text: isRevenue ? 'Total Revenue ($)' : 'Total Bookings',
                },
            },
            fill: {
                opacity: 1,
            },
            tooltip: {
                y: {
                    formatter: function (val) {
                        return isRevenue ? '$' + val.toLocaleString() : val.toString();
                    },
                },
            },
        };
    });

    prepareDataForChat(): ChartData {
        let name =
            this.selectedMetric() === 'count' ? 'Total Bookings' : 'Revenue($)';

        return {
            categories: this.data().map((item) =>
                formatTimestampLabel(item.timestamp, this.selectedTimeframe())
            ),
            series: [
                {
                    name,
                    data: this.data().map((item) => item.value ?? 0),
                },
            ],
        };
    }
}
