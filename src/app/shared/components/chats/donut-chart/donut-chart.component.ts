import { Component, computed, input, ViewChild } from '@angular/core';
import {
  type ApexChart,
  type ApexDataLabels,
  type ApexFill,
  type ApexLegend,
  type ApexNonAxisChartSeries,
  type ApexPlotOptions,
  type ApexResponsive,
  type ApexStroke,
  type ApexTitleSubtitle,
  type ApexTooltip,
  type ChartComponent,
  NgApexchartsModule,
} from 'ng-apexcharts';
import type { GroupCount } from 'src/app/shared/types/api';

export type ChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  stroke: ApexStroke;
  title: ApexTitleSubtitle;
  tooltip: ApexTooltip;
  fill: ApexFill;
  legend: ApexLegend;
  labels: string[];
  responsive: ApexResponsive[];
};

type ChartData = {
  series: number[];
  labels: string[];
};

@Component({
  selector: 'app-donut-chart',
  templateUrl: './donut-chart.component.html',
  styleUrl: './donut-chart.component.css',
  imports: [NgApexchartsModule],
})
export class DonutChartComponent<T> {
  @ViewChild('donut-chart') chart: ChartComponent;

  data = input<GroupCount<T>[]>();
  chartData = computed<ChartData>(() => this.transformDataToChartFormat());

  public chartOptions = computed<Partial<ChartOptions>>(() => {
    const data = this.chartData();

    return {
      series: data.series,
      chart: {
        type: 'donut',
        height: 350,
      },
      labels: data.labels,
      dataLabels: {
        enabled: true,
      },
      fill: {
        opacity: 1,
      },
      stroke: {
        width: 1,
        colors: ['#fff'],
      },
      legend: {
        position: 'bottom',
        horizontalAlign: 'center',
      },
      tooltip: {
        y: {
          formatter: (val) => val.toString(),
        },
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: 200,
            },
            legend: {
              position: 'bottom',
            },
          },
        },
      ],
    };
  });
  private transformDataToChartFormat(): ChartData {
    const groupData = this.data();

    if (!groupData || groupData.length === 0) {
      return { series: [], labels: [] };
    }

    const series = groupData.map((item) => item.count);
    const labels = groupData.map((item) => String(item.group));

    return {
      series,
      labels,
    };
  }
}
