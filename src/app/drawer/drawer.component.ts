import { Component, ViewChild } from '@angular/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { DrawerModule } from 'primeng/drawer';
import { ButtonModule } from 'primeng/button';
import { Ripple } from 'primeng/ripple';
import { AvatarModule } from 'primeng/avatar';
import { StyleClass } from 'primeng/styleclass';
import { Drawer } from 'primeng/drawer';
import { BadgeModule } from 'primeng/badge';

@Component({
  selector: 'app-drawer', 
  standalone: true,
  imports: [DrawerModule, ButtonModule, Ripple, AvatarModule, StyleClass, BadgeModule],
  templateUrl: './drawer.component.html',
  styleUrl: './drawer.component.css'
})
export class DrawerComponent {
  @ViewChild('drawerRef') drawerRef!: Drawer;

    closeCallback(e: Event): void {
        this.drawerRef.close(e);
    }

    activeMenu: string | null = null;

    toggleMenu(menu: string) {
        this.activeMenu = this.activeMenu === menu ? null : menu;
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
}
