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

  OpenTags(tag: string): void {
    switch (tag) {
      case 'Inicio':
        this.visibleInicio = !this.visibleInicio;
        this.anguloInicio = this.visibleInicio ? '180' : '0';
        break;
      case 'Pages':
        this.visiblePages = !this.visiblePages;
        this.anguloPages = this.visiblePages ? '180' : '0';
        break;
      case 'Auth':
        this.visibleAuth = !this.visibleAuth;
        this.anguloAuth = this.visibleAuth ? '180' : '0';
        break;
      case 'Utils':
        this.visibleUtils = !this.visibleUtils;
        this.anguloUtils = this.visibleUtils ? '180' : '0';
        break;
      case 'Support':
        this.visibleSupport = !this.visibleSupport;
        this.anguloSupport = this.visibleSupport ? '180' : '0';
        break;
    }
  }

  constructor(private breakpointObserver: BreakpointObserver) {
    this.breakpointObserver.observe([Breakpoints.Small, Breakpoints.XSmall])
      .subscribe((result) => {
        this.posicion = result.matches ? 'top' : 'left';
      });
  }

  visibleDrawer: boolean = false;
  posicion: string = 'left';

  anguloInicio: string = '0';
  visibleInicio: boolean = false;
  anguloPages: string = '0';
  visiblePages: boolean = false;
  anguloAuth: string = '0';
  visibleAuth: boolean = false;
  anguloUtils: string = '0';
  visibleUtils: boolean = false;
  anguloSupport: string = '0';
  visibleSupport: boolean = false;
}
