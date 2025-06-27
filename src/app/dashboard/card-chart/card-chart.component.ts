import { ChangeDetectorRef, Component, effect, inject, OnInit, PLATFORM_ID, Input } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ChartModule } from 'primeng/chart';
import { CardModule } from 'primeng/card';

@Component({
  selector: 'app-card-chart',
  imports: [ChartModule, CardModule],
  templateUrl: './card-chart.component.html',
  styleUrl: './card-chart.component.css'
})
export class CardChartComponent implements OnInit {
  @Input() labelData: string[] = [];
  @Input() valueData: number[] = [];
  @Input() percentage: number = 0;
  @Input() valueRevenue: string = '$0';
  @Input() valueSales: string = '0';
  data: any;
  options: any;

  platformId = inject(PLATFORM_ID);

  constructor(private cd: ChangeDetectorRef) { }

  themeEffect = effect(() => {
    this.initChart();
  });

  ngOnInit() {
    this.initChart();
  }

  initChart() {
    if (isPlatformBrowser(this.platformId)) {
      const documentStyle = getComputedStyle(document.documentElement);

      this.data = {
        labels: this.labelData,
        datasets: [
          {
            label: 'Sales/Order Per Day',
            data: this.valueData,
            fill: false,
            borderColor: documentStyle.getPropertyValue('--p-stone-50'),
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 5
          }
        ]
      };

      this.options = {
        maintainAspectRatio: false,
        responsive: true,
        aspectRatio: 0.6,
        interaction: {
          mode: 'nearest', // Detecta el punto más cercano al cursor
          intersect: false // Permite que el hover funcione en cualquier área
        },
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          x: {
            display: false
          },
          y: {
            display: false
          }
        }
      };
      this.cd.markForCheck()
    }
  }
}
