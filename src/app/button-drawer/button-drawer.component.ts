import { Component, Input } from '@angular/core';
import { NgIf } from '@angular/common';
import { BadgeModule } from 'primeng/badge';

@Component({
  selector: 'app-button-drawer',
  imports: [NgIf, BadgeModule],
  templateUrl: './button-drawer.component.html',
  styleUrl: './button-drawer.component.css'
})
export class ButtonDrawerComponent {
  @Input() icon: string = '';
  @Input() content: string = '';
  @Input() visibleMore: boolean = false;
  @Input() anguloMore: string = '0';
  @Input() badgeValue: number = 0;
}
