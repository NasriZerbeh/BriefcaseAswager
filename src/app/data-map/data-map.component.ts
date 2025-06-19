import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserMapComponent } from '../user-map/user-map.component';
import { DividerModule } from 'primeng/divider';

@Component({
  selector: 'app-data-map',
  imports: [CommonModule, UserMapComponent, DividerModule],
  templateUrl: './data-map.component.html',
  styleUrl: './data-map.component.css'
})
export class DataMapComponent implements OnInit {
  @Input() data: {iconCodPais: string, pais: string, lat: number, lng: number, cantidad: number, color: string }[] = []
  totalValue: number = 0;

  ngOnInit() {
    this.totalValue = this.data.map(e => e.cantidad).reduce((acc, val) => acc + val, 0);
  }
}
