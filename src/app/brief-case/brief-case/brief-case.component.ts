import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PortfolioI18nService, ProjectItem } from '../../core/i18n/portfolio-i18n.service';
import { CvModalService } from '../../core/cv/cv-modal.service';
import { ClipboardFeedbackService } from '../../core/clipboard/clipboard-feedback.service';
import { CatCompanionService } from '../../core/cat/cat-companion.service';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { CatTargetDirective } from '../../shared/directives/cat-target.directive';
import { CountUpDirective } from '../../shared/directives/count-up.directive';
import { SiteNavbarComponent } from '../../shared/components/site-navbar/site-navbar.component';
import { PipelineVisualizerComponent } from '../../shared/components/pipeline-visualizer/pipeline-visualizer.component';
import { ProjectDetailModalComponent } from '../../shared/components/project-detail-modal/project-detail-modal.component';

@Component({
  selector: 'app-brief-case',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    RevealDirective,
    CatTargetDirective,
    CountUpDirective,
    SiteNavbarComponent,
    PipelineVisualizerComponent,
    ProjectDetailModalComponent
  ],
  templateUrl: './brief-case.component.html',
  styleUrl: './brief-case.component.css'
})
export class BriefCaseComponent {
  readonly i18n = inject(PortfolioI18nService);
  readonly cvModal = inject(CvModalService);
  readonly clipboard = inject(ClipboardFeedbackService);
  private readonly catCompanion = inject(CatCompanionService);

  readonly selectedProject = signal<ProjectItem | null>(null);

  scrollToSection(sectionId: string): void {
    if (typeof document === 'undefined') {
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  openProject(project: ProjectItem): void {
    this.selectedProject.set(project);
  }

  closeProject(): void {
    this.selectedProject.set(null);
  }

  copyHeroEmail(): void {
    this.catCompanion.notifyAction(this.i18n.copy().home.catQuips.copyEmailDone);
    void this.clipboard.copyText(
      'hero-email',
      'zerbehnasrielias@gmail.com',
      this.i18n.copy().contacts.copiedToast
    );
  }

  copyContact(id: string, value: string): void {
    this.catCompanion.notifyAction(this.i18n.copy().home.catQuips.copyContactDone);
    void this.clipboard.copyText(id, value, this.i18n.copy().contacts.copiedToast);
  }
}
