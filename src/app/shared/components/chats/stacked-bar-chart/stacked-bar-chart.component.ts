import { Component, input, ViewChild, computed } from '@angular/core';
import {
  ApexAxisChartSeries,
  ApexChart,
  ChartComponent,
  ApexDataLabels,
  ApexXAxis,
  ApexPlotOptions,
  ApexStroke,
  ApexTitleSubtitle,
  ApexTooltip,
  ApexFill,
  ApexLegend,
  NgApexchartsModule,
} from 'ng-apexcharts';
import { GroupCount } from 'src/app/shared/types/api';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  xaxis: ApexXAxis;
  stroke: ApexStroke;
  title: ApexTitleSubtitle;
  tooltip: ApexTooltip;
  fill: ApexFill;
  legend: ApexLegend;
};

type ChartData = {
  categories: string[];
  series: { name: string; data: number[] }[];
};

@Component({
  selector: 'app-stacked-bar-chart',
  templateUrl: './stacked-bar-chart.component.html',
  styleUrl: './stacked-bar-chart.component.css',
  imports: [NgApexchartsModule],
})
export class StackedBarChatComponent<T> {
  @ViewChild('stacked-bar-chart') chart: ChartComponent;

  data = input<GroupCount<T>[]>();
  chartData = computed<ChartData>(() => this.transformDataToChartFormat());

  public chartOptions = computed<Partial<ChartOptions>>(() => {
    const data = this.chartData();

    return {
      series: data.series,
      chart: {
        type: 'bar',
        height: 350,
        stacked: true,
        stackType: '100%',
      },
      plotOptions: {
        bar: {
          horizontal: true,
        },
      },
      stroke: {
        width: 1,
        colors: ['#fff'],
      },
      xaxis: {
        categories: data.categories,
        title: {
          text: 'Percentage of Total Bookings',
        },
      },
      tooltip: {
        y: {
          formatter: function (val) {
            return val.toString();
          },
        },
      },
      fill: {
        opacity: 1,
      },
      legend: {
        position: 'top',
        horizontalAlign: 'left',
        offsetX: 40,
      },
    };
  });

  private transformDataToChartFormat(): ChartData {
    const groupData = this.data();

    if (!groupData || groupData.length === 0) {
      return { categories: [], series: [] };
    }

    const categories = [''];
    const series = groupData.map((item) => ({
      name: String(item.group),
      data: [item.count],
    }));

    return {
      categories,
      series,
    };
  }
}
