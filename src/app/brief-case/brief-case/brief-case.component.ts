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
import { CatMascotComponent } from '../cat-mascot/cat-mascot.component';

@Component({
  selector: 'app-brief-case',
  imports: [ButtonModule, CommonModule, CatMascotComponent],
  templateUrl: './brief-case.component.html',
  styleUrl: './brief-case.component.css'
})
export class BriefCaseComponent {
  components: Type<any>[] = [HomeComponent, AboutMeComponent, DetailsAboutMeComponent, EducationComponent, TechnologiesComponent, WorkManagementComponent, WorkExperienceComponent, ContactsComponent];
  sectionTitles: string[] = [
    'Home',
    'About',
    'Profile',
    'Education',
    'Tech Stack',
    'Workflow',
    'Experience',
    'Contact'
  ];
  index = 0;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragging = false;

  get currentComponent(): Type<any> {
    return this.components[this.index];
  }

  next(): void {
    this.index = (this.index + 1) % this.components.length;
  }

  prev(): void {
    this.index = (this.index - 1 + this.components.length) % this.components.length;
  }

  goTo(index: number): void {
    this.index = index;
  }

  onDragStart(event: PointerEvent): void {
    const target = event.target as HTMLElement;
    if (target.closest('app-cat-mascot')) {
      return;
    }

    this.dragging = true;
    this.dragStartX = event.clientX;
    this.dragStartY = event.clientY;
  }

  onDragEnd(event: PointerEvent): void {
    if (!this.dragging) {
      return;
    }
    this.dragging = false;

    const deltaX = event.clientX - this.dragStartX;
    const deltaY = event.clientY - this.dragStartY;

    if (Math.abs(deltaX) < 60 || Math.abs(deltaY) > 85) {
      return;
    }

    if (deltaX < 0) {
      this.next();
      return;
    }
    this.prev();
  }
}

