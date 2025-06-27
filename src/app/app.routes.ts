import { Routes } from '@angular/router';
import { AppComponent } from './app.component';
import { DashboardComponent } from './dashboard/dashboard/dashboard.component';
import { BriefCaseComponent } from './brief-case/brief-case/brief-case.component';

export const routes: Routes = [
  {
    path: '',
    component: BriefCaseComponent
  },
  {
    path: 'Dashboard',
    component: DashboardComponent
  }
];

