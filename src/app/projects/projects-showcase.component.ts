import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PortfolioI18nService, ProjectItem } from '../core/i18n/portfolio-i18n.service';
import { SiteNavbarComponent } from '../shared/components/site-navbar/site-navbar.component';
import { ProjectDetailModalComponent } from '../shared/components/project-detail-modal/project-detail-modal.component';
import { RevealDirective } from '../shared/directives/reveal.directive';
import { CatTargetDirective } from '../shared/directives/cat-target.directive';

type ProjectFilter = 'all' | 'saas' | 'hardware' | 'realtime';

@Component({
  selector: 'app-projects-showcase',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    SiteNavbarComponent,
    ProjectDetailModalComponent,
    RevealDirective,
    CatTargetDirective
  ],
  templateUrl: './projects-showcase.component.html',
  styleUrl: './projects-showcase.component.css'
})
export class ProjectsShowcaseComponent {
  readonly i18n = inject(PortfolioI18nService);

  readonly activeFilter = signal<ProjectFilter>('all');
  readonly selectedProject = signal<ProjectItem | null>(null);

  readonly allCount = computed<number>(() => this.i18n.projects().length);
  readonly saasCount = computed<number>(
    () => this.i18n.projects().filter((item) => item.category === 'saas').length
  );
  readonly hardwareCount = computed<number>(
    () => this.i18n.projects().filter((item) => item.category === 'hardware').length
  );
  readonly realtimeCount = computed<number>(
    () => this.i18n.projects().filter((item) => item.category === 'realtime').length
  );

  readonly filteredProjects = computed<ProjectItem[]>(() => {
    const items = this.i18n.projects();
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
