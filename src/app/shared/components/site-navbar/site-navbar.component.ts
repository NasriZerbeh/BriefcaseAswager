import { Component, HostListener, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PortfolioI18nService } from '../../../core/i18n/portfolio-i18n.service';
import { CvModalService } from '../../../core/cv/cv-modal.service';
import { CatCompanionService } from '../../../core/cat/cat-companion.service';
import { CatTargetDirective } from '../../directives/cat-target.directive';

@Component({
  selector: 'app-site-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, CatTargetDirective],
  templateUrl: './site-navbar.component.html',
  styleUrl: './site-navbar.component.css'
})
export class SiteNavbarComponent {
  @Input() mode: 'editorial' | 'projects' = 'editorial';

  readonly i18n = inject(PortfolioI18nService);
  readonly cvModal = inject(CvModalService);
  readonly catCompanion = inject(CatCompanionService);
  readonly mobileMenuOpen = signal(false);

  toggleCat(): void {
    this.catCompanion.togglePause();
  }

  toggleMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  scrollToSection(sectionId: string): void {
    this.closeMenu();
    if (typeof document === 'undefined') {
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  @HostListener('window:keydown.escape')
  onEscape(): void {
    this.closeMenu();
  }
}
