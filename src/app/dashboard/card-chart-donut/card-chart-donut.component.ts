import { Component, OnInit, PLATFORM_ID, ChangeDetectorRef, inject, effect, Input } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DividerModule } from 'primeng/divider';
import { ChartModule } from 'primeng/chart';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';

@Component({
  selector: 'app-card-chart-donut',
  imports: [DividerModule, ChartModule, CommonModule, CardModule],
  templateUrl: './card-chart-donut.component.html',
  styleUrl: './card-chart-donut.component.css'
})
export class CardChartDonutComponent implements OnInit {
  data: any;
  options: any;
  @Input() items: { text: string, value: number, colors: string }[] = [];

  totalValue: number = 0;
  backColor: string[] = [];
  hoverColor: string[] = [];

  platformId = inject(PLATFORM_ID);
  constructor(private cd: ChangeDetectorRef) { }

  themeEffect = effect(() => {
    this.initChart();
  });

  ngOnInit() {
    if (typeof document !== 'undefined') {
      const documentStyle = getComputedStyle(document.documentElement);
      this.items.map(e => e.colors).forEach(color => {
        this.backColor.push(documentStyle.getPropertyValue('--p-' + color + '-500'));
        this.hoverColor.push(documentStyle.getPropertyValue('--p-' + color + '-400'));
      });
    }
    for (let i = 0; i < this.items.length; i++) {
      this.totalValue += this.items[i].value;
    }
    this.initChart();
  }

  initChart() {
    if (isPlatformBrowser(this.platformId)) {
      const documentStyle = getComputedStyle(document.documentElement);
      const textColor = documentStyle.getPropertyValue('--p-text-color');

      this.data = {
        labels: this.items.map(e => e.text),
        datasets: [
          {
            data: this.items.map(e => e.value),
            backgroundColor: this.backColor,
            hoverBackgroundColor: this.hoverColor,
          }
        ]
      };

      this.options = {
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: textColor,
              usePointStyle: true,
              pointStyle: 'circle'
            }
          }
        }
      };
      this.cd.markForCheck()
    }
  }
}
