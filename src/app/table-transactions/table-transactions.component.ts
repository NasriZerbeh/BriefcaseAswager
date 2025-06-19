import { Component, Input } from '@angular/core';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { RatingModule } from 'primeng/rating';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-table-transactions',
  imports: [TableModule, TagModule, RatingModule, ButtonModule, CommonModule],
  templateUrl: './table-transactions.component.html',
  styleUrl: './table-transactions.component.css'
})
export class TableTransactionsComponent {
  @Input() products: { id: string, date: Date, amount: number, status: string }[] = [];

  getSeverity(status: string) {
    switch (status) {
      case 'Completed':
        return 'success';
      case 'In Progress':
        return 'warn';
      case 'Refused':
        return 'danger';
      default:
        return '';
    }
  }

  getIcon(status: string) {
    switch (status) {
      case 'Completed':
        return 'pi pi-check';
      case 'In Progress':
        return 'pi pi-hourglass';
      case 'Refused':
        return 'pi pi-times';
      default:
        return '';
    }
  }

  getColor(status: string) {
    switch (status) {
      case 'Completed':
        return '#4ADE80';
      case 'In Progress':
        return '#FB923C';
      case 'Refused':
        return '#F87171';
      default:
        return '';
    }
  }
}