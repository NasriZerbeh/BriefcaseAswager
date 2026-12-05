import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectDetailModalComponent } from './project-detail-modal.component';
import { PortfolioI18nService } from '../../../core/i18n/portfolio-i18n.service';

describe('ProjectDetailModalComponent', () => {
  let component: ProjectDetailModalComponent;
  let fixture: ComponentFixture<ProjectDetailModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectDetailModalComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectDetailModalComponent);
    component = fixture.componentInstance;
    const i18n = TestBed.inject(PortfolioI18nService);
    component.project = i18n.copy().projects.items[0];
    fixture.detectChanges();
  });

  it('should render project title and emit closed on escape', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('LEsys');

    const closeSpy = spyOn(component.closed, 'emit');
    component.onEscape();
    expect(closeSpy).toHaveBeenCalled();
  });
});
