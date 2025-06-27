import { isPlatformBrowser } from '@angular/common';
import { Component, Inject, PLATFORM_ID, AfterViewInit, Input } from '@angular/core';

@Component({
  selector: 'app-user-map',
  imports: [],
  templateUrl: './user-map.component.html',
  styleUrl: './user-map.component.css'
})

export class UserMapComponent implements AfterViewInit {
  @Input() data: {iconCodPais: string, pais: string, lat: number, lng: number, cantidad: number, color: string }[] = []

  private mapa!: L.Map;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) { }

  async ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      const L = await import('leaflet');
      this.mapa = L.map('mapa', {
        center: [20, 0],
        zoom: 1,
        minZoom: 1,
        maxZoom: 5,
        maxBounds: [
          [-85, -180], 
          [85, 180]    
        ]
      });

      this.mapa.scrollWheelZoom.disable(); 
      this.mapa.doubleClickZoom.disable(); 

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        noWrap: true 
      }).addTo(this.mapa);

      this.agregarMarcadores(L); 
    }
  }

  private async agregarMarcadores(L: typeof import('leaflet')) {
    for (const item of this.data) {
      const marcador = L.circleMarker([item.lat, item.lng], {
        radius: 6,
        fillColor: item.color,
        color: '#000',
        weight: 1,
        opacity: 1,
        fillOpacity: 0.8
      });

      marcador
        .addTo(this.mapa)
        .bindTooltip(`<strong>${item.pais}</strong><br>Usuarios: ${item.cantidad}`, {
          direction: 'top',
          offset: [0, -5],
          opacity: 0.9
        });
    }
  }
}


