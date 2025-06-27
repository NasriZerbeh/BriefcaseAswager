import { Component, Input } from '@angular/core';
import { ProgressBarModule } from 'primeng/progressbar';
import { ToastModule } from 'primeng/toast';
import { DividerModule } from 'primeng/divider';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-card-progress-bars',
  imports: [ProgressBarModule, ToastModule, DividerModule, CommonModule],
  templateUrl: './card-progress-bars.component.html',
  styleUrl: './card-progress-bars.component.css'
})
export class CardProgressBarsComponent {
  @Input() items: { text: string, value: number, color: string }[] = [];
}
