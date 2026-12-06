import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  effect,
  inject
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  CAT_PHYSICS,
  CatCompanionService,
  CatPose
} from '../../core/cat/cat-companion.service';
import { PortfolioI18nService } from '../../core/i18n/portfolio-i18n.service';

@Component({
  selector: 'app-cat-mascot',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cat-mascot.component.html',
  styleUrl: './cat-mascot.component.css'
})
export class CatMascotComponent implements AfterViewInit, OnDestroy {
  @ViewChild('mascotEl') private mascotEl?: ElementRef<HTMLElement>;

  readonly catCompanion = inject(CatCompanionService);
  private readonly i18n = inject(PortfolioI18nService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ngZone = inject(NgZone);

  spriteRows: string[] = [];
  meowText = '';
  meowDurationMs = 1600;
  miniEmoteText = '';
  miniEmoteTone: 'cyan' | 'amber' = 'cyan';
  bubbleAbove = true;
  bubbleAlign: 'left' | 'center' | 'right' = 'center';
  sparkles: { id: number; glyph: '✦' | '♥'; tone: 'cyan' | 'crimson' }[] = [];

  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly spriteCache = new Map<string, string[]>();

  private static readonly DRAG_THRESHOLD_PX = 6;
  private static readonly BUBBLE_FLIP_Y_PX = 145;

  private animationFrameId: number | null = null;
  private meowTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private miniEmoteTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private readonly sparkleTimers = new Set<ReturnType<typeof setTimeout>>();
  private dragOffsetX = 0;
  private dragOffsetY = 0;
  private pendingPointerStart: { x: number; y: number } | null = null;
  private lastPointerHandledAt = 0;
  private purrCooldownUntil = 0;
  private quipIndex = 0;
  private sparkleSeq = 0;
  private lastHandledTargetSeq = 0;
  private lastHandledActionSeq = 0;
  private lastHandledLandingSeq = 0;
  private lastHandledPetEmoteSeq = 0;
  private lastRenderedSpriteKey = '';
  private lastRenderedFacing: 1 | -1 = -1;
  private lastRenderedBubbleAlign: 'left' | 'center' | 'right' = 'center';
  private lastRenderedBubbleAbove = true;
  private viewInitialized = false;

  constructor() {
    this.syncSpriteIfNeeded();

    effect(() => {
      const paused = this.catCompanion.isPaused();
      if (!this.isBrowser || !this.viewInitialized) {
        return;
      }
      if (paused) {
        this.miniEmoteText = '';
        this.stopAnimationLoop();
        this.syncDomTransform();
        this.syncSpriteIfNeeded();
        this.updateBubblePlacement();
      } else {
        this.syncDomTransform();
        this.syncSpriteIfNeeded();
        this.updateBubblePlacement();
        this.startAnimationLoopIfActive();
      }
      this.cdr.markForCheck();
    });

    effect(() => {
      const reduced = this.catCompanion.isReducedMotion();
      if (!this.isBrowser || !this.viewInitialized) {
        return;
      }
      if (reduced) {
        this.miniEmoteText = '';
        this.stopAnimationLoop();
        this.syncDomTransform();
        this.syncSpriteIfNeeded();
      } else {
        this.startAnimationLoopIfActive();
      }
      this.cdr.markForCheck();
    });

    effect(() => {
      const cmd = this.catCompanion.targetCommand();
      if (!this.isBrowser || !cmd || cmd.seq === this.lastHandledTargetSeq) {
        return;
      }
      this.lastHandledTargetSeq = cmd.seq;
      if (this.catCompanion.isPaused() || this.isDraggingMascot) {
        return;
      }
      if (cmd.quip) {
        this.showSpeech(cmd.quip, 2400);
      }
      this.cdr.markForCheck();
    });

    effect(() => {
      const ev = this.catCompanion.actionEvent();
      if (!this.isBrowser || !ev || ev.seq === this.lastHandledActionSeq) {
        return;
      }
      this.lastHandledActionSeq = ev.seq;
      if (ev.quip) {
        this.showSpeech(ev.quip, 1700);
      }
      if (ev.jump && !this.catCompanion.isPaused() && !this.catCompanion.isReducedMotion()) {
        this.catCompanion.hop(210);
      }
      this.syncSpriteIfNeeded();
      this.cdr.markForCheck();
    });

    effect(() => {
      const landing = this.catCompanion.landingEvent();
      if (!this.isBrowser || !landing || landing.seq === this.lastHandledLandingSeq) {
        return;
      }
      this.lastHandledLandingSeq = landing.seq;
      if (!this.catCompanion.isPaused() && !this.catCompanion.isReducedMotion()) {
        this.emitSparkle('✦', 'cyan');
        this.cdr.markForCheck();
      }
    });

    effect(() => {
      const emote = this.catCompanion.petEmote();
      if (!this.isBrowser || !emote || emote.seq === this.lastHandledPetEmoteSeq) {
        return;
      }
      this.lastHandledPetEmoteSeq = emote.seq;
      if (this.catCompanion.isPaused() || this.catCompanion.isReducedMotion() || this.isDraggingMascot) {
        return;
      }
      if (emote.kind === 'groom') {
        this.showMiniEmote(this.i18n.lang() === 'es' ? '*se lame*' : '*lick lick*', 'cyan', 1500);
      } else if (emote.kind === 'tumble') {
        this.showMiniEmote(this.i18n.lang() === 'es' ? '¡ups!' : 'oops!', 'amber', 1000);
      }
      this.syncSpriteIfNeeded();
      this.cdr.markForCheck();
    });
  }

  get mascotX(): number {
    return this.catCompanion.physics.x;
  }

  get mascotY(): number {
    return this.catCompanion.physics.y;
  }

  get pose(): CatPose {
    return this.catCompanion.physics.pose;
  }

  get facingRight(): boolean {
    return this.catCompanion.physics.facing === 1;
  }

  get isDraggingMascot(): boolean {
    return this.catCompanion.physics.isDragging;
  }

  get isPerched(): boolean {
    return this.catCompanion.physics.perchedTargetId !== null;
  }

  get isOnFloor(): boolean {
    return this.catCompanion.physics.isOnFloor;
  }

  get squashScaleY(): number {
    return this.catCompanion.physics.squashScaleY;
  }

  get mascotTransform(): string {
    const p = this.catCompanion.physics;
    return `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
  }

  get mascotAriaLabel(): string {
    return this.i18n.lang() === 'es'
      ? 'Nya-Bot, gato interactivo del portafolio. Haz clic para interactuar o arrastra.'
      : 'Nya-Bot, interactive pixel cat companion. Click to pet or drag.';
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) {
      return;
    }

    this.viewInitialized = true;
    this.catCompanion.setViewport(window.innerWidth, window.innerHeight);
    this.updateBubblePlacement();
    this.syncSpriteIfNeeded();
    this.syncDomTransform();
    this.cdr.detectChanges();

    this.startAnimationLoopIfActive();
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) {
      return;
    }
    this.stopAnimationLoop();
    if (this.meowTimeoutId) {
      clearTimeout(this.meowTimeoutId);
      this.meowTimeoutId = null;
    }
    if (this.miniEmoteTimeoutId) {
      clearTimeout(this.miniEmoteTimeoutId);
      this.miniEmoteTimeoutId = null;
    }
    for (const timer of this.sparkleTimers) {
      clearTimeout(timer);
    }
    this.sparkleTimers.clear();
  }

  onMascotPointerDown(event: PointerEvent): void {
    if (!this.isBrowser || event.button > 0) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    if (this.catCompanion.isPaused() || this.catCompanion.isReducedMotion()) {
      this.lastPointerHandledAt = performance.now();
      this.triggerInteractiveQuip();
      return;
    }

    const p = this.catCompanion.physics;
    this.dragOffsetX = event.clientX - p.x;
    this.dragOffsetY = event.clientY - p.y;
    // Defer beginDrag until pointer moves past DRAG_THRESHOLD_PX so taps trigger a hop instead of cancelling vy.
    this.pendingPointerStart = { x: event.clientX, y: event.clientY };
  }

  onMascotClick(event: MouseEvent): void {
    if (!this.isBrowser) {
      return;
    }
    event.stopPropagation();
    if (performance.now() - this.lastPointerHandledAt < 50) {
      return;
    }
    this.triggerInteractiveQuip();
    this.syncDomTransform();
    this.cdr.markForCheck();
  }

  onMascotKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.triggerInteractiveQuip();
    }
  }

  onMascotMouseEnter(): void {
    if (!this.isBrowser || this.isDraggingMascot || this.catCompanion.isPaused()) {
      return;
    }
    if (!this.meowText) {
      this.sayPurr();
    }
  }

  triggerInteractiveQuip(): void {
    const quips =
      this.i18n.lang() === 'es'
        ? ['prrr~ ¡Hola!', '-60% ms con Redis!', '.NET 8+ Ready!', 'nya~ ¡Acariciame!', 'SignalR Live!']
        : ['prrr~ Hello!', '-60% ms via Redis!', '.NET 8+ Ready!', 'nya~ Pet me!', 'SignalR Live!'];

    const text = this.catCompanion.isPaused() ? 'zzz...' : quips[this.quipIndex % quips.length];
    this.quipIndex += 1;
    this.showSpeech(text, 1600);

    if (!this.catCompanion.isPaused() && !this.catCompanion.isReducedMotion()) {
      this.emitSparkle('♥', 'crimson');
      this.catCompanion.hop(CAT_PHYSICS.TAP_HOP_SPEED);
      this.syncSpriteIfNeeded();
    }
  }

  @HostListener('document:visibilitychange')
  onVisibilityChange(): void {
    if (!this.isBrowser) {
      return;
    }
    this.catCompanion.resetFrameClock();
  }

  @HostListener('window:pointermove', ['$event'])
  onWindowPointerMove(event: PointerEvent): void {
    if (!this.isBrowser || this.catCompanion.isPaused() || this.catCompanion.isReducedMotion()) {
      return;
    }

    if (!this.isDraggingMascot && this.pendingPointerStart) {
      const moved = Math.hypot(
        event.clientX - this.pendingPointerStart.x,
        event.clientY - this.pendingPointerStart.y
      );
      if (moved < CatMascotComponent.DRAG_THRESHOLD_PX) {
        return;
      }
      this.pendingPointerStart = null;
      this.catCompanion.beginDrag();
      this.syncSpriteIfNeeded();
      this.cdr.markForCheck();
    }

    if (this.isDraggingMascot) {
      this.catCompanion.moveDrag(event.clientX - this.dragOffsetX, event.clientY - this.dragOffsetY);
      this.updateBubblePlacement();
      this.syncDomTransform();
      return;
    }

    this.reactCalmlyToCursor(event);
  }

  @HostListener('window:pointerup')
  onWindowPointerUp(): void {
    if (!this.isBrowser) {
      return;
    }

    if (this.isDraggingMascot) {
      this.pendingPointerStart = null;
      this.lastPointerHandledAt = performance.now();
      this.catCompanion.endDrag();
      this.catCompanion.resetFrameClock();
      this.syncSpriteIfNeeded();
      this.syncDomTransform();
      this.cdr.markForCheck();
      return;
    }

    if (this.pendingPointerStart) {
      this.pendingPointerStart = null;
      this.lastPointerHandledAt = performance.now();
      this.triggerInteractiveQuip();
      this.syncDomTransform();
      this.cdr.markForCheck();
    }
  }

  @HostListener('window:pointercancel')
  onWindowPointerCancel(): void {
    if (!this.isBrowser) {
      return;
    }
    this.pendingPointerStart = null;
    if (this.isDraggingMascot) {
      this.catCompanion.endDrag();
      this.catCompanion.resetFrameClock();
      this.syncSpriteIfNeeded();
      this.syncDomTransform();
      this.cdr.markForCheck();
    }
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    if (!this.isBrowser) {
      return;
    }
    this.catCompanion.setViewport(window.innerWidth, window.innerHeight);
    this.updateBubblePlacement();
    this.syncDomTransform();
    this.cdr.markForCheck();
  }

  private startAnimationLoopIfActive(): void {
    if (
      this.animationFrameId !== null ||
      this.catCompanion.isPaused() ||
      this.catCompanion.isReducedMotion()
    ) {
      return;
    }

    this.catCompanion.resetFrameClock();

    this.ngZone.runOutsideAngular(() => {
      const tick = (time: number): void => {
        if (this.catCompanion.isPaused() || this.catCompanion.isReducedMotion()) {
          this.animationFrameId = null;
          return;
        }

        this.catCompanion.tick(time);
        this.syncDomTransform();

        const spriteChanged = this.syncSpriteIfNeeded();
        const bubbleChanged = this.updateBubblePlacement();
        const facingChanged = this.catCompanion.physics.facing !== this.lastRenderedFacing;

        if (spriteChanged || bubbleChanged || facingChanged) {
          this.lastRenderedFacing = this.catCompanion.physics.facing;
          this.ngZone.run(() => {
            this.cdr.detectChanges();
          });
        }

        this.animationFrameId = requestAnimationFrame(tick);
      };

      this.animationFrameId = requestAnimationFrame(tick);
    });
  }

  private stopAnimationLoop(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.catCompanion.resetFrameClock();
  }

  private syncDomTransform(): void {
    const el = this.mascotEl?.nativeElement;
    if (!el) {
      return;
    }
    const p = this.catCompanion.physics;
    const drop = Math.max(0, p.shadowDropPx);
    const shadowScale = Math.max(0.45, 1 - drop / 280);
    const shadowOpacity = Math.max(0.14, 0.46 - drop / 360);
    el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
    el.style.setProperty('--squash-y', p.squashScaleY.toFixed(4));
    el.style.setProperty('--shadow-drop', `${drop.toFixed(1)}px`);
    el.style.setProperty('--shadow-scale', shadowScale.toFixed(3));
    el.style.setProperty('--shadow-opacity', shadowOpacity.toFixed(3));
  }

  private reactCalmlyToCursor(event: PointerEvent): void {
    const p = this.catCompanion.physics;
    if (p.isAirborne) {
      return;
    }

    const centerX = p.x + this.catCompanion.catWidth / 2;
    const centerY = p.y + this.catCompanion.catHeight / 2;
    const deltaX = event.clientX - centerX;
    const deltaY = event.clientY - centerY;
    const distance = Math.hypot(deltaX, deltaY);

    if (distance > 96 || Math.abs(deltaY) > 76) {
      return;
    }

    this.catCompanion.acknowledgeCursorNear(event.clientX);
    const now = performance.now();
    if (
      (p.pose === 'sit' ||
        p.pose === 'idle' ||
        p.pose === 'sleep' ||
        p.pose === 'lay' ||
        p.pose === 'watch' ||
        p.pose === 'groom' ||
        p.pose === 'stretch') &&
      now > this.purrCooldownUntil &&
      !this.meowText
    ) {
      this.purrCooldownUntil = now + 4500;
      this.sayPurr();
    }
  }

  private sayPurr(): void {
    const sounds = ['prrr~', 'mrrr~', 'brrrp~'];
    this.showSpeech(sounds[Math.floor(Math.random() * sounds.length)], 1400);
  }

  private showSpeech(text: string, durationMs: number): void {
    this.updateBubblePlacement();
    this.meowDurationMs = durationMs;
    this.meowText = text;
    if (this.meowTimeoutId) {
      clearTimeout(this.meowTimeoutId);
    }
    this.meowTimeoutId = setTimeout(() => {
      this.meowText = '';
      this.cdr.markForCheck();
    }, durationMs);
  }

  private showMiniEmote(text: string, tone: 'cyan' | 'amber', durationMs: number): void {
    this.miniEmoteText = text;
    this.miniEmoteTone = tone;
    if (this.miniEmoteTimeoutId) {
      clearTimeout(this.miniEmoteTimeoutId);
    }
    this.miniEmoteTimeoutId = setTimeout(() => {
      this.miniEmoteText = '';
      this.cdr.markForCheck();
    }, durationMs);
  }

  private emitSparkle(glyph: '✦' | '♥', tone: 'cyan' | 'crimson'): void {
    this.sparkleSeq += 1;
    const id = this.sparkleSeq;
    this.sparkles = [...this.sparkles.slice(-1), { id, glyph, tone }];
    const timer = setTimeout(() => {
      this.sparkleTimers.delete(timer);
      this.sparkles = this.sparkles.filter((item) => item.id !== id);
      this.cdr.markForCheck();
    }, 760);
    this.sparkleTimers.add(timer);
  }

  private updateBubblePlacement(): boolean {
    const p = this.catCompanion.physics;
    const vw = this.viewportWidth;
    const catCenterX = p.x + this.catCompanion.catWidth / 2;
    const maxBubbleWidth = Math.min(265, Math.max(140, vw - 24));
    const halfBubble = maxBubbleWidth / 2;

    const nextAbove = p.y >= CatMascotComponent.BUBBLE_FLIP_Y_PX;
    let nextAlign: 'left' | 'center' | 'right' = 'center';
    if (catCenterX - halfBubble < 12) {
      nextAlign = 'left';
    } else if (catCenterX + halfBubble > vw - 12) {
      nextAlign = 'right';
    }

    const changed =
      nextAbove !== this.lastRenderedBubbleAbove || nextAlign !== this.lastRenderedBubbleAlign;
    this.bubbleAbove = nextAbove;
    this.bubbleAlign = nextAlign;
    this.lastRenderedBubbleAbove = nextAbove;
    this.lastRenderedBubbleAlign = nextAlign;
    return changed;
  }

  private syncSpriteIfNeeded(): boolean {
    const p = this.catCompanion.physics;
    const frame = p.pose === 'walk' ? p.walkFrame : p.idleFrame;
    const key = `${p.pose}:${frame}`;
    if (key === this.lastRenderedSpriteKey) {
      return false;
    }
    this.lastRenderedSpriteKey = key;
    let cached = this.spriteCache.get(key);
    if (!cached) {
      cached = this.buildSprite(p.pose, frame);
      this.spriteCache.set(key, cached);
    }
    this.spriteRows = cached;
    return true;
  }

  private paintRect(
    canvas: string[][],
    x: number,
    y: number,
    w: number,
    h: number,
    value = 'K'
  ): void {
    for (let yy = y; yy < y + h; yy++) {
      for (let xx = x; xx < x + w; xx++) {
        if (xx >= 0 && xx < 96 && yy >= 0 && yy < 64) {
          canvas[yy][xx] = value;
        }
      }
    }
  }

  private buildSprite(pose: CatPose, frame: number): string[] {
    const canvas = Array.from({ length: 64 }, () => Array.from({ length: 96 }, () => '.'));
    const rect = (x: number, y: number, w: number, h: number, value = 'K'): void =>
      this.paintRect(canvas, x, y, w, h, value);

    if (pose === 'sleep' || pose === 'lay') {
      const breathe = frame === 2 ? 1 : 0;
      this.drawTail(canvas, 11, 39 + breathe, frame === 1 ? -1 : 0, true);
      this.drawBody(canvas, 25, 43 + breathe, true);
      this.drawHead(canvas, 62, 35 + breathe, true);
      rect(29, 55, 34, 2, 'K');
      return canvas.map((row) => row.join(''));
    }

    if (pose === 'sit') {
      this.drawSittingCat(canvas, frame);
      return canvas.map((row) => row.join(''));
    }

    if (pose === 'groom') {
      this.drawGroomingCat(canvas, frame);
      return canvas.map((row) => row.join(''));
    }

    if (pose === 'stretch') {
      this.drawStretchingCat(canvas, frame);
      return canvas.map((row) => row.join(''));
    }

    if (pose === 'crouch') {
      this.drawCrouchingCat(canvas, frame);
      return canvas.map((row) => row.join(''));
    }

    if (pose === 'tumble') {
      this.drawTumblingCat(canvas, frame);
      return canvas.map((row) => row.join(''));
    }

    const walkBob = pose === 'walk' && (frame === 1 || frame === 3) ? -1 : 0;
    const idleBreathe = pose === 'idle' && frame === 2 ? 1 : 0;
    const jumpStretch = pose === 'jump' ? -2 : pose === 'fall' ? 1 : 0;
    const y = walkBob + idleBreathe + jumpStretch;

    let tailLift = 0;
    if (pose === 'walk') {
      tailLift = frame === 1 ? -1 : frame === 3 ? 1 : 0;
    } else if (pose === 'jump') {
      tailLift = 2;
    } else if (pose === 'fall') {
      tailLift = -3;
    } else if (pose === 'idle') {
      tailLift = frame === 1 ? -1 : frame === 2 ? 1 : 0;
    }

    const headY = pose === 'jump' ? y - 2 : pose === 'fall' ? y + 1 : y;
    const looking = pose === 'watch' || (pose === 'idle' && frame === 1);
    const blinking = pose === 'idle' && frame === 3;
    const earTwitch = pose === 'idle' && frame === 1;

    this.drawTail(canvas, 10, 37 + y, tailLift);
    this.drawBody(canvas, 24, 36 + y, false);
    this.drawHead(
      canvas,
      60,
      25 + headY,
      blinking,
      looking,
      pose === 'jump' || earTwitch,
      pose === 'fall'
    );

    if (pose === 'jump') {
      // Hind legs trailing downward, front paws tucked up for upward arc
      rect(29, 53 + y, 7, 5, 'K');
      rect(31, 53 + y, 3, 4, 'W');
      rect(52, 51 + y, 8, 3, 'K');
      rect(54, 51 + y, 4, 2, 'W');
    } else if (pose === 'fall') {
      // All four paws extended downward ready for one-way landing
      rect(30, 52 + y, 6, 8, 'K');
      rect(53, 52 + y, 6, 8, 'K');
      rect(32, 53 + y, 2, 6, 'W');
      rect(55, 53 + y, 2, 6, 'W');
    } else if (pose === 'walk') {
      this.drawWalkLegs(canvas, y, frame);
    } else {
      rect(32, 51 + y, 5, 10, 'K');
      rect(55, 51 + y, 5, 10, 'K');
      rect(34, 53 + y, 2, 7, 'W');
      rect(57, 53 + y, 2, 7, 'W');
    }

    return canvas.map((row) => row.join(''));
  }

  private drawWalkLegs(canvas: string[][], y: number, frame: number): void {
    const rect = (x: number, ry: number, w: number, h: number, value = 'K'): void => {
      for (let yy = ry; yy < ry + h; yy++) {
        for (let xx = x; xx < x + w; xx++) {
          if (xx >= 0 && xx < 96 && yy >= 0 && yy < 64) {
            canvas[yy][xx] = value;
          }
        }
      }
    };

    const gaits = [
      { bx: 34, bh: 10, fx: 53, fh: 10 },
      { bx: 32, bh: 9, fx: 56, fh: 10 },
      { bx: 30, bh: 10, fx: 58, fh: 10 },
      { bx: 32, bh: 10, fx: 55, fh: 9 }
    ];
    const g = gaits[frame % gaits.length];
    rect(g.bx, 51 + y, 5, g.bh, 'K');
    rect(g.fx, 51 + y, 5, g.fh, 'K');
    rect(g.bx + 2, 53 + y, 2, Math.max(2, g.bh - 3), 'W');
    rect(g.fx + 2, 53 + y, 2, Math.max(2, g.fh - 3), 'W');
  }

  private drawBody(canvas: string[][], x: number, y: number, laying: boolean, sitting = false): void {
    const px = (rx: number, ry: number, value = 'K'): void => {
      if (rx >= 0 && rx < 96 && ry >= 0 && ry < 64) {
        canvas[ry][rx] = value;
      }
    };
    const rect = (rx: number, ry: number, w: number, h: number, value = 'K'): void => {
      for (let yy = ry; yy < ry + h; yy++) {
        for (let xx = rx; xx < rx + w; xx++) {
          px(xx, yy, value);
        }
      }
    };
    const height = laying ? 12 : sitting ? 20 : 16;
    rect(x + 6, y, 27, 1);
    rect(x + 2, y + 1, 35, height - 2);
    rect(x, y + 5, 39, Math.max(1, height - 9));
    rect(x + 6, y + height - 1, 27, 1);
    rect(x + 6, y + 2, 27, Math.max(1, height - 5), 'W');
    rect(x + 3, y + 6, 32, Math.max(1, height - 10), 'W');
    rect(x + 5, y + height - 3, 26, 2, 'G');
  }

  private drawHead(
    canvas: string[][],
    x: number,
    y: number,
    sleepy: boolean,
    looking = false,
    earsPerked = false,
    earsFlared = false
  ): void {
    const px = (rx: number, ry: number, value = 'K'): void => {
      if (rx >= 0 && rx < 96 && ry >= 0 && ry < 64) {
        canvas[ry][rx] = value;
      }
    };
    const rect = (rx: number, ry: number, w: number, h: number, value = 'K'): void => {
      for (let yy = ry; yy < ry + h; yy++) {
        for (let xx = rx; xx < rx + w; xx++) {
          px(xx, yy, value);
        }
      }
    };
    const earLift = earsPerked ? -1 : earsFlared ? 1 : 0;
    const earSpread = earsFlared ? 1 : 0;
    rect(x + 5, y, 16, 1);
    rect(x + 2, y + 1, 22, 22);
    rect(x, y + 6, 26, 13);
    rect(x + 4 - earSpread, y - 6 + earLift, 7, 8 - earLift);
    rect(x + 17 + earSpread, y - 6 + earLift, 7, 8 - earLift);
    rect(x + 3, y + 4, 20, 16, 'W');
    rect(x + 5, y + 2, 15, 4, 'W');
    rect(x + 12, y + 15, 4, 3, 'W');
    rect(x + 6 - earSpread, y - 4 + earLift, 2, 4, 'P');
    rect(x + 20 + earSpread, y - 4 + earLift, 2, 4, 'P');
    if (sleepy) {
      rect(x + 8, y + 11, 4, 1);
      rect(x + 17, y + 11, 4, 1);
    } else {
      rect(x + (looking ? 10 : 8), y + 10, 3, 4);
      rect(x + (looking ? 19 : 17), y + 10, 3, 4);
      rect(x + (looking ? 10 : 8), y + 10, 1, 1, 'W');
      rect(x + (looking ? 19 : 17), y + 10, 1, 1, 'W');
    }
    rect(x + 14, y + 16, 1, 1, 'P');
    rect(x + 13, y + 18, 1, 1);
    rect(x + 16, y + 18, 1, 1);
  }

  private drawTail(canvas: string[][], x: number, y: number, lift: number, resting = false): void {
    const px = (rx: number, ry: number, value = 'K'): void => {
      if (rx >= 0 && rx < 96 && ry >= 0 && ry < 64) {
        canvas[ry][rx] = value;
      }
    };
    const rect = (rx: number, ry: number, w: number, h: number, value = 'K'): void => {
      for (let yy = ry; yy < ry + h; yy++) {
        for (let xx = rx; xx < rx + w; xx++) {
          px(xx, yy, value);
        }
      }
    };
    if (resting) {
      rect(x + 2, y + 9 + lift, 24, 5);
      rect(x, y + 5 + lift, 9, 8);
      rect(x + 4, y + 11 + lift, 18, 2, 'W');
      return;
    }

    rect(x + 21, y + 5 + lift, 10, 7);
    rect(x + 17, y - 2 + lift, 8, 10);
    rect(x + 19, y - 10 + lift, 7, 9);
    rect(x + 23, y - 14 + lift, 5, 5);
    rect(x + 23, y + 7 + lift, 6, 3, 'W');
    rect(x + 19, y + lift, 4, 7, 'W');
    rect(x + 21, y - 8 + lift, 3, 6, 'W');
  }

  private drawSittingCat(canvas: string[][], frame: number): void {
    const tailSway = frame === 1 ? -1 : frame === 2 ? 1 : 0;
    const blink = frame === 3;
    const earPerk = frame === 2;
    const earTwitch = frame === 1;
    this.drawTail(canvas, 11, 39, tailSway);
    this.paintRect(canvas, 31, 34, 28, 25);
    this.paintRect(canvas, 28, 40, 34, 16);
    this.paintRect(canvas, 34, 36, 22, 21, 'W');
    this.paintRect(canvas, 31, 43, 28, 11, 'W');
    this.paintRect(canvas, 34, 54, 8, 8);
    this.paintRect(canvas, 50, 54, 8, 8);
    this.paintRect(canvas, 36, 55, 4, 5, 'W');
    this.paintRect(canvas, 52, 55, 4, 5, 'W');
    this.drawHead(canvas, 57, 23, blink, false, earPerk, earTwitch);
  }

  private drawGroomingCat(canvas: string[][], frame: number): void {
    const lickStep = frame % 2;
    this.drawTail(canvas, 11, 39, lickStep === 1 ? 1 : 0);
    // Sitting torso
    this.paintRect(canvas, 31, 34, 28, 25);
    this.paintRect(canvas, 28, 40, 34, 16);
    this.paintRect(canvas, 34, 36, 22, 21, 'W');
    this.paintRect(canvas, 31, 43, 28, 11, 'W');
    // Hind paw planted, front paw lifted to mouth/cheek across 2 alternating frames
    this.paintRect(canvas, 34, 54, 8, 8);
    this.paintRect(canvas, 36, 55, 4, 5, 'W');
    // Tilted head with happy closed eyes
    this.drawHead(canvas, 58, 25 + lickStep, true, false, false, false);
    // Raised licking paw + pink toe bean + tiny pink tongue
    const pawY = lickStep === 0 ? 41 : 38;
    const pawX = lickStep === 0 ? 64 : 66;
    this.paintRect(canvas, 53, 47, 10, 6);
    this.paintRect(canvas, 55, 48, 7, 4, 'W');
    this.paintRect(canvas, pawX, pawY, 9, 8);
    this.paintRect(canvas, pawX + 2, pawY + 1, 5, 5, 'W');
    this.paintRect(canvas, pawX + 4, pawY + 2, 2, 2, 'P');
    // Cute pink tongue on frame 0
    if (lickStep === 0) {
      this.paintRect(canvas, 71, 43, 2, 2, 'P');
    }
  }

  private drawStretchingCat(canvas: string[][], frame: number): void {
    const breathe = frame % 2;
    // High tail curl
    this.drawTail(canvas, 10, 29 + breathe, -3);
    // Arched hindquarters sloping down into low stretched shoulders
    this.paintRect(canvas, 24, 32 + breathe, 18, 16);
    this.paintRect(canvas, 26, 34 + breathe, 14, 12, 'W');
    this.paintRect(canvas, 36, 39 + breathe, 18, 13);
    this.paintRect(canvas, 38, 41 + breathe, 15, 9, 'W');
    this.paintRect(canvas, 28, 45 + breathe, 24, 3, 'G');
    // Straight back legs
    this.paintRect(canvas, 26, 48, 6, 13);
    this.paintRect(canvas, 28, 49, 2, 10, 'W');
    // Front paws stretched far forward along the floor
    this.paintRect(canvas, 52, 53, 22, 7);
    this.paintRect(canvas, 54, 54, 18, 4, 'W');
    this.paintRect(canvas, 70, 56, 2, 2, 'P');
    // Head lowered happily over stretched front paws
    this.drawHead(canvas, 59, 31 + breathe, true, false, true, false);
  }

  private drawCrouchingCat(canvas: string[][], frame: number): void {
    const wiggle = frame % 2 === 0 ? 1 : -1;
    // Lowered tail wiggling side to side before leap
    this.drawTail(canvas, 9, 43, wiggle);
    // Coiled low body hugging the floor
    this.drawBody(canvas, 24, 42, false);
    // Tucked coiled legs
    this.paintRect(canvas, 28, 54, 10, 7);
    this.paintRect(canvas, 30, 55, 6, 4, 'W');
    this.paintRect(canvas, 53, 54, 9, 7);
    this.paintRect(canvas, 55, 55, 5, 4, 'W');
    // Focused head tucked forward, ears perked
    this.drawHead(canvas, 61, 32, false, true, true, false);
  }

  private drawTumblingCat(canvas: string[][], frame: number): void {
    const roll = frame % 2;
    // Curled/rolled body on floor with paws kicked up
    this.drawTail(canvas, 13, 45 - roll, roll === 0 ? 2 : -1, true);
    this.drawBody(canvas, 28, 41 + roll, true);
    // Upward kicked paws with pink paw pads visible!
    this.paintRect(canvas, 32, 33 + roll, 6, 9);
    this.paintRect(canvas, 34, 34 + roll, 2, 6, 'W');
    this.paintRect(canvas, 34, 34 + roll, 2, 2, 'P');
    this.paintRect(canvas, 50, 32 + roll, 6, 10);
    this.paintRect(canvas, 52, 33 + roll, 2, 6, 'W');
    this.paintRect(canvas, 52, 33 + roll, 2, 2, 'P');
    // Startled head with flared ears & >< dizzy expression
    this.drawHead(canvas, 59, 31 + roll, true, false, false, true);
    this.paintRect(canvas, 68, 41 + roll, 2, 2, 'P');
  }

  private get viewportWidth(): number {
    return this.catCompanion.viewport.width;
  }
}
