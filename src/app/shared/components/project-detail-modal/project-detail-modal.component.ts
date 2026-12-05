import { Component, EventEmitter, HostListener, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PortfolioI18nService, ProjectItem } from '../../../core/i18n/portfolio-i18n.service';

@Component({
  selector: 'app-project-detail-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './project-detail-modal.component.html',
  styleUrl: './project-detail-modal.component.css'
})
export class ProjectDetailModalComponent {
  @Input() project: ProjectItem | null = null;
  @Output() closed = new EventEmitter<void>();

  readonly i18n = inject(PortfolioI18nService);

  close(): void {
    this.closed.emit();
  }

  @HostListener('window:keydown.escape')
  onEscape(): void {
    if (this.project) {
      this.close();
    }
  }
}
