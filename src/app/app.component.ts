import { Component } from '@angular/core';
import { NavBarComponent } from './nav-bar/nav-bar.component';
import { CardInfoComponent } from './card-info/card-info.component';
import { CardChartComponent } from './card-chart/card-chart.component';
import { CardChartDonutComponent } from './card-chart-donut/card-chart-donut.component';
import { CardProgressBarsComponent } from './card-progress-bars/card-progress-bars.component';
import { DataMapComponent } from './data-map/data-map.component';
import { ListCustomerComponent } from './list-customer/list-customer.component';
import { TableTransactionsComponent } from './table-transactions/table-transactions.component';

@Component({
  selector: 'app-root',
  imports: [NavBarComponent, CardInfoComponent, CardChartComponent, CardChartDonutComponent, CardProgressBarsComponent, DataMapComponent, ListCustomerComponent, TableTransactionsComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent{
  dates: Date[] = [
    new Date(2025,5,10,3,40),
    new Date(2025,5,11,7,10),
    new Date(2025,5,12,1,45),
    new Date(2025,5,13,11,30),
    new Date(2025,5,14,12,50),
    new Date(2025,5,15,9,12),
    new Date(2025,5,16,4,22)
  ]
}