import { Component, Input } from '@angular/core';
import { AvatarModule } from 'primeng/avatar';
import { AvatarGroupModule } from 'primeng/avatargroup';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-customer',
  imports: [AvatarModule, AvatarGroupModule, CommonModule, ButtonModule],
  templateUrl: './customer.component.html',
  styleUrl: './customer.component.css'
})
export class CustomerComponent {
  @Input() photo: string = '';
  @Input() name: string = '';
  @Input() jobTittle: string = '';
  @Input() iconList: { icon: string, color: string }[] = [];
  imagenValida: boolean = true;

  get inicialesUsuario(): string {
    return this.name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase();
  }
}
