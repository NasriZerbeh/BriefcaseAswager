import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ProjectsShowcaseComponent } from './projects-showcase.component';
import { routes } from '../app.routes';

describe('ProjectsShowcaseComponent', () => {
  let component: ProjectsShowcaseComponent;
  let fixture: ComponentFixture<ProjectsShowcaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectsShowcaseComponent],
      providers: [provideRouter(routes)]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectsShowcaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render all 4 real projects by default', () => {
    expect(component.filteredProjects().length).toBe(4);
  });

  it('should filter hardware projects', () => {
    component.setFilter('hardware');
    expect(component.filteredProjects().length).toBe(1);
    expect(component.filteredProjects()[0].id).toBe('snap360');
  });

  it('should open and close project detail modal', () => {
    const target = component.filteredProjects()[3];
    component.openProject(target);
    expect(component.selectedProject()?.id).toBe(target.id);
    component.closeProject();
    expect(component.selectedProject()).toBeNull();
  });
});
