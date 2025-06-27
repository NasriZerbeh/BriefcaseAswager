import { Component, Input } from '@angular/core';
import { CustomerComponent } from '../customer/customer.component';
import { DividerModule } from 'primeng/divider';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-list-customer',
  imports: [CustomerComponent, DividerModule, CommonModule],
  templateUrl: './list-customer.component.html',
  styleUrl: './list-customer.component.css'
})
export class ListCustomerComponent {
  @Input() data: { photo: string, name: string, jobTittle: string, iconList: { icon: string, color: string }[] }[] = [];
}
