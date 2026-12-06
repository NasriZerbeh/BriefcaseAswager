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

  it('should render all real projects by default and expose dynamic category counts', () => {
    expect(component.filteredProjects().length).toBe(component.i18n.projects().length);
    expect(component.allCount()).toBe(4);
    expect(component.saasCount()).toBe(2);
    expect(component.hardwareCount()).toBe(1);
    expect(component.realtimeCount()).toBe(1);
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
