import { Component } from '@angular/core';
import { NavBarComponent } from './nav-bar/nav-bar.component';
import { CardInfoComponent } from './card-info/card-info.component';
import { CardChartComponent } from './card-chart/card-chart.component';

@Component({
  selector: 'app-root',
  imports: [NavBarComponent, CardInfoComponent, CardChartComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent{
  
}