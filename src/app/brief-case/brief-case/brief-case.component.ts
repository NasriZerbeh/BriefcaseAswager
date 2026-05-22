import { Component, HostListener, Type } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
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
  imports: [ButtonModule, TagModule, CommonModule, CatMascotComponent],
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
  currentIndex = 0;
  transitionState: 'idle' | 'out' | 'in' = 'idle';
  private transitionLock = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragCurrentX = 0;
  private dragCurrentY = 0;
  private dragging = false;
  private dragPointerType: string = '';

  get currentComponent(): Type<any> {
    return this.components[this.currentIndex];
  }

  next(): void {
    const nextIndex = (this.currentIndex + 1) % this.components.length;
    this.navigateTo(nextIndex);
  }

  prev(): void {
    const prevIndex = (this.currentIndex - 1 + this.components.length) % this.components.length;
    this.navigateTo(prevIndex);
  }

  goTo(index: number): void {
    this.navigateTo(index);
  }

  onDragStart(event: PointerEvent): void {
    const target = event.target as HTMLElement;
    if (target.closest('app-cat-mascot')) {
      return;
    }

    const isTouch = event.pointerType === 'touch';
    const isSmallScreen = typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches;
    if (!isTouch || !isSmallScreen) {
      this.dragging = false;
      return;
    }

    this.dragging = true;
    this.dragPointerType = event.pointerType;
    this.dragStartX = event.clientX;
    this.dragStartY = event.clientY;
    this.dragCurrentX = event.clientX;
    this.dragCurrentY = event.clientY;
  }

  onTouchStart(event: TouchEvent): void {
    if (!this.isMobileViewport()) {
      return;
    }
    const touch = event.changedTouches[0];
    if (!touch) {
      return;
    }
    this.dragging = true;
    this.dragPointerType = 'touch';
    this.dragStartX = touch.clientX;
    this.dragStartY = touch.clientY;
    this.dragCurrentX = touch.clientX;
    this.dragCurrentY = touch.clientY;
  }

  onTouchMove(event: TouchEvent): void {
    if (!this.dragging || this.dragPointerType !== 'touch') {
      return;
    }
    const touch = event.changedTouches[0];
    if (!touch) {
      return;
    }
    this.dragCurrentX = touch.clientX;
    this.dragCurrentY = touch.clientY;
  }

  onTouchEnd(event: TouchEvent): void {
    if (!this.dragging || this.dragPointerType !== 'touch') {
      return;
    }
    this.dragging = false;
    const touch = event.changedTouches[0];
    const endX = touch?.clientX ?? this.dragCurrentX;
    const endY = touch?.clientY ?? this.dragCurrentY;
    const deltaX = endX - this.dragStartX;
    const deltaY = endY - this.dragStartY;
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);
    const isHorizontalSwipe = absX > 42 && absX > absY * 1.15;

    if (!isHorizontalSwipe) {
      return;
    }

    if (deltaX < 0) {
      this.next();
      return;
    }
    this.prev();
  }

  @HostListener('window:pointermove', ['$event'])
  onWindowPointerMove(event: PointerEvent): void {
    if (!this.dragging) return;
    this.dragCurrentX = event.clientX;
    this.dragCurrentY = event.clientY;
  }

  @HostListener('window:pointerup', ['$event'])
  @HostListener('window:pointercancel', ['$event'])
  onDragEnd(event: PointerEvent): void {
    if (!this.dragging) {
      return;
    }
    this.dragging = false;
    if (this.dragPointerType !== 'touch') {
      return;
    }

    const endX = event.clientX || this.dragCurrentX;
    const endY = event.clientY || this.dragCurrentY;
    const deltaX = endX - this.dragStartX;
    const deltaY = endY - this.dragStartY;

    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);
    const isHorizontalSwipe = absX > 42 && absX > absY * 1.15;

    if (!isHorizontalSwipe) {
      return;
    }

    if (deltaX < 0) {
      this.next();
      return;
    }
    this.prev();
  }

  private isMobileViewport(): boolean {
    return typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches;
  }

  private navigateTo(targetIndex: number): void {
    if (this.transitionLock || targetIndex === this.currentIndex || targetIndex < 0 || targetIndex >= this.components.length) {
      return;
    }

    this.transitionLock = true;
    this.transitionState = 'out';

    setTimeout(() => {
      this.currentIndex = targetIndex;
      this.transitionState = 'in';

      setTimeout(() => {
        this.transitionState = 'idle';
        this.transitionLock = false;
      }, 360);
    }, 260);
  }
}

