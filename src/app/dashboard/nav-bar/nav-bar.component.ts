import { Component, OnInit } from '@angular/core';
import { MenubarModule } from 'primeng/menubar';
import { AvatarModule } from 'primeng/avatar';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { DrawerComponent } from '../drawer/drawer.component';
import { TextboxComponent } from '../textbox/textbox.component';

@Component({
  selector: 'app-nav-bar',
  imports: [MenubarModule, AvatarModule, CommonModule, ButtonModule, DrawerComponent, TextboxComponent],
  templateUrl: './nav-bar.component.html',
  styleUrl: './nav-bar.component.css'
})
export class NavBarComponent{
  search: string = '';
}
