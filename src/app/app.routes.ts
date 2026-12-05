import { Routes } from '@angular/router';
import { BriefCaseComponent } from './brief-case/brief-case/brief-case.component';

export const routes: Routes = [
  {
    path: '',
    component: BriefCaseComponent
  },
  {
    path: 'projects',
    loadComponent: () =>
      import('./projects/projects-showcase.component').then((m) => m.ProjectsShowcaseComponent)
  },
  {
    path: 'Dashboard',
    loadComponent: () =>
      import('./projects/projects-showcase.component').then((m) => m.ProjectsShowcaseComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
