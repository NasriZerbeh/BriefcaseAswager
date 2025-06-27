import { Component, Input } from '@angular/core';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-card-info',
  imports: [CardModule, ButtonModule],
  templateUrl: './card-info.component.html',
  styleUrl: './card-info.component.css'
})
export class CardInfoComponent {
  @Input() value: string = '';
  @Input() tittle: string = '';
  @Input() iconTittle: string = '';
  @Input() description: string = '';
  @Input() iconDescription: string = '';
  @Input() color: string = 'white';
}
