import { Component, Type } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { HomeComponent } from '../home/home.component';
import { AboutMeComponent } from '../about-me/about-me.component';
import { DetailsAboutMeComponent } from '../details-about-me/details-about-me.component';
import { EducationComponent } from '../education/education.component';
import { TechnologiesComponent } from '../technologies/technologies.component';
import { WorkManagementComponent } from '../work-management/work-management.component';
import { WorkExperienceComponent } from '../work-experience/work-experience.component';
import { ContactsComponent } from '../contacts/contacts.component';

@Component({
  selector: 'app-brief-case',
  imports: [ButtonModule, CommonModule],
  templateUrl: './brief-case.component.html',
  styleUrl: './brief-case.component.css'
})
export class BriefCaseComponent {
  components: Type<any>[] = [HomeComponent, AboutMeComponent, DetailsAboutMeComponent, EducationComponent, TechnologiesComponent, WorkManagementComponent, WorkExperienceComponent, ContactsComponent];
  index = 0;

  get currentComponent(): Type<any> {
    return this.components[this.index];
  }

  next(): void {
    this.index = (this.index + 1) % this.components.length;
  }

  prev(): void {
    this.index = (this.index - 1 + this.components.length) % this.components.length;
  }
}

