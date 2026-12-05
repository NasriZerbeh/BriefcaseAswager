import { Component, HostListener, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PortfolioI18nService, ProjectItem } from '../core/i18n/portfolio-i18n.service';
import { CatMascotComponent } from '../brief-case/cat-mascot/cat-mascot.component';
import { SiteNavbarComponent } from '../shared/components/site-navbar/site-navbar.component';
import { ProjectDetailModalComponent } from '../shared/components/project-detail-modal/project-detail-modal.component';
import { RevealDirective } from '../shared/directives/reveal.directive';

type ProjectFilter = 'all' | 'saas' | 'hardware' | 'realtime';

@Component({
  selector: 'app-projects-showcase',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    SiteNavbarComponent,
    ProjectDetailModalComponent,
    CatMascotComponent,
    RevealDirective
  ],
  templateUrl: './projects-showcase.component.html',
  styleUrl: './projects-showcase.component.css'
})
export class ProjectsShowcaseComponent {
  readonly i18n = inject(PortfolioI18nService);
  private readonly platformId = inject(PLATFORM_ID);

  readonly activeFilter = signal<ProjectFilter>('all');
  readonly selectedProject = signal<ProjectItem | null>(null);
  readonly isMobileLayout = signal<boolean>(this.checkMobileViewport());

  @HostListener('window:resize')
  onWindowResize(): void {
    this.isMobileLayout.set(this.checkMobileViewport());
  }

  private checkMobileViewport(): boolean {
    if (!isPlatformBrowser(this.platformId)) return false;
    return window.matchMedia('(max-width: 768px)').matches;
  }

  readonly filteredProjects = computed<ProjectItem[]>(() => {
    const items = this.i18n.copy().projects.items;
    const filter = this.activeFilter();
    if (filter === 'all') {
      return items;
    }
    return items.filter((item) => item.category === filter);
  });

  setFilter(filter: ProjectFilter): void {
    this.activeFilter.set(filter);
  }

  openProject(project: ProjectItem): void {
    this.selectedProject.set(project);
  }

  closeProject(): void {
    this.selectedProject.set(null);
  }
}
