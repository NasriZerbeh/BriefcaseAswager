import { Component, ViewChild } from '@angular/core';
import { ButtonDrawerComponent } from '../button-drawer/button-drawer.component';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { DrawerModule } from 'primeng/drawer';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { Drawer } from 'primeng/drawer';
import { BadgeModule } from 'primeng/badge';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-drawer', 
  standalone: true,
  imports: [DrawerModule, ButtonDrawerComponent, ButtonModule, AvatarModule, BadgeModule, NgIf],
  templateUrl: './drawer.component.html',
  styleUrl: './drawer.component.css'
})
export class DrawerComponent {
  @ViewChild('drawerRef') drawerRef!: Drawer;

    closeCallback(e: Event): void {
        this.drawerRef.close(e);
    }

    OpenTags(tag: string): void
    {
      switch(tag)
      {
        case 'Favorite':
          this.visibleFavorite = !this.visibleFavorite;
          this.anguloFavorite = this.visibleFavorite ? '180' : '0';
          break;
        case 'App':
          this.visibleApp = !this.visibleApp;
          this.anguloApp = this.visibleApp ? '180' : '0';
          break;
        case 'Report':
          this.visibleReport = !this.visibleReport;
          this.anguloReport = this.visibleReport ? '180' : '0';
          break;
        case 'Revenue':
          this.visibleRevenue = !this.visibleRevenue;
          this.anguloRevenue = this.visibleRevenue ? '180' : '0';
          break;
      }
    }

    constructor(private breakpointObserver: BreakpointObserver) {
        this.breakpointObserver.observe([Breakpoints.Small, Breakpoints.XSmall])
            .subscribe((result) => {
                this.posicion = result.matches ? 'top' : 'left';
                console.log('Posición:', this.posicion);
            });
    }

    visible: boolean = false;
    posicion: string = 'left';
    anguloFavorite: string = '0';
    visibleFavorite: boolean = false;
    anguloApp: string = '0';
    visibleApp: boolean = false;
    anguloReport: string = '0';
    visibleReport: boolean = false;
    anguloRevenue: string = '0';
    visibleRevenue: boolean = false;
}
