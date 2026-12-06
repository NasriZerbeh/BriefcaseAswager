import {
  AfterViewInit,
  Directive,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  PLATFORM_ID,
  inject
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Directive({
  selector: '[appCountUp]',
  standalone: true
})
export class CountUpDirective implements AfterViewInit, OnChanges, OnDestroy {
  @Input('appCountUp') target = 0;
  @Input() countPrefix = '';
  @Input() countSuffix = '';
  @Input() countStart = 0;
  @Input() countDuration = 850;

  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly platformId = inject(PLATFORM_ID);
  private observer: IntersectionObserver | null = null;
  private rafId: number | null = null;
  private hasAnimated = false;

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      this.renderValue(this.target);
      return;
    }

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      this.hasAnimated = true;
      this.renderValue(this.target);
      return;
    }

    const rect = this.el.nativeElement.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      this.startCount();
      return;
    }

    this.renderValue(this.countStart);
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            this.startCount();
            this.disconnectObserver();
            break;
          }
        }
      },
      { threshold: 0.2 }
    );
    this.observer.observe(this.el.nativeElement);
  }

  ngOnChanges(): void {
    if (this.hasAnimated) {
      this.renderValue(this.target);
    }
  }

  ngOnDestroy(): void {
    this.disconnectObserver();
    if (this.rafId !== null && isPlatformBrowser(this.platformId)) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private startCount(): void {
    if (this.hasAnimated) {
      this.renderValue(this.target);
      return;
    }
    this.hasAnimated = true;

    const startVal = this.countStart;
    const endVal = this.target;
    const duration = Math.max(200, this.countDuration);
    const startTime = performance.now();

    const step = (now: number): void => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = Math.round(startVal + (endVal - startVal) * eased);
      this.renderValue(current);

      if (progress < 1) {
        this.rafId = requestAnimationFrame(step);
      } else {
        this.renderValue(endVal);
        this.rafId = null;
      }
    };

    this.rafId = requestAnimationFrame(step);
  }

  private renderValue(value: number): void {
    this.el.nativeElement.textContent = `${this.countPrefix}${value}${this.countSuffix}`;
  }

  private disconnectObserver(): void {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }
}
