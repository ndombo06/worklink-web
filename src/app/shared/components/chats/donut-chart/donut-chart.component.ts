import { Component, ViewChild, input, computed } from '@angular/core';
import {
  ApexNonAxisChartSeries,
  ApexChart,
  ChartComponent,
  ApexDataLabels,
  ApexPlotOptions,
  ApexStroke,
  ApexTitleSubtitle,
  ApexTooltip,
  ApexFill,
  ApexLegend,
  NgApexchartsModule,
  ApexResponsive,
} from 'ng-apexcharts';
import { GroupCount } from 'src/app/shared/types/api';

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

    console.log('+++ Chart Data inside chart options: ', this.chartData());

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
          formatter: function (val) {
            return val.toString();
          },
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
