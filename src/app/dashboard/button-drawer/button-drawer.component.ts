import { Component, Input } from '@angular/core';
import { NgIf } from '@angular/common';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-button-drawer',
  imports: [NgIf, BadgeModule, ButtonModule],
  templateUrl: './button-drawer.component.html',
  styleUrl: './button-drawer.component.css'
})
export class ButtonDrawerComponent {
  @Input() icon: string = '';
  @Input() content: string = '';
  @Input() anguloMore: string | null = null;
  @Input() badgeValue: number = 0;
  @Input() disable: boolean = false;
}
