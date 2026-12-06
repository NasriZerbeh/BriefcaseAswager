import {
  Directive,
  ElementRef,
  HostBinding,
  HostListener,
  Input,
  OnDestroy,
  PLATFORM_ID,
  computed,
  inject
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CatCompanionService } from '../../core/cat/cat-companion.service';

@Directive({
  selector: '[appCatTarget]',
  standalone: true
})
export class CatTargetDirective implements OnDestroy {
  @Input({ alias: 'appCatTarget', required: true }) targetId = '';
  @Input() catQuip = '';

  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly catCompanion = inject(CatCompanionService);

  private readonly visited = computed(() => this.catCompanion.visitedIds().has(this.targetId));
  private readonly active = computed(() => this.catCompanion.activeTargetId() === this.targetId);

  @HostBinding('attr.data-cat-target')
  get dataCatTarget(): string {
    return this.targetId;
  }

  @HostBinding('class.cat-visited')
  get isVisited(): boolean {
    return this.visited();
  }

  @HostBinding('class.cat-active')
  get isActive(): boolean {
    return this.active();
  }

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.notifyVisit();
  }

  @HostListener('cat-target-reenter')
  onParentReenter(): void {
    this.notifyVisit();
  }

  @HostListener('focusin')
  onFocusIn(): void {
    this.notifyVisit();
  }

  @HostListener('pointerdown')
  onPointerDown(): void {
    this.notifyVisit();
  }

  @HostListener('mouseleave', ['$event'])
  onMouseLeave(event?: MouseEvent): void {
    this.catCompanion.leaveTarget(this.targetId);
    const related = event?.relatedTarget;
    if (related && typeof (related as HTMLElement).closest === 'function') {
      const parentTarget = (related as HTMLElement).closest('[data-cat-target]') as HTMLElement | null;
      if (parentTarget && parentTarget !== this.el.nativeElement) {
        parentTarget.dispatchEvent(new CustomEvent('cat-target-reenter'));
      }
    }
  }

  @HostListener('focusout')
  onFocusOut(): void {
    this.catCompanion.leaveTarget(this.targetId);
  }

  ngOnDestroy(): void {
    if (this.targetId) {
      this.catCompanion.leaveTarget(this.targetId);
    }
  }

  private notifyVisit(): void {
    if (!isPlatformBrowser(this.platformId) || !this.targetId) {
      return;
    }
    this.catCompanion.visitTarget(this.targetId, this.el.nativeElement, this.catQuip);
  }
}
