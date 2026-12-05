import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, HostBinding, HostListener, Inject, Input, OnChanges, OnDestroy, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

type MascotPose = 'idle' | 'walk' | 'sit' | 'lay' | 'watch' | 'jump' | 'fall';

@Component({
  selector: 'app-cat-mascot',
  imports: [CommonModule],
  templateUrl: './cat-mascot.component.html',
  styleUrl: './cat-mascot.component.css'
})
export class CatMascotComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() docked = false;
  @Input() compact = false;

  @HostBinding('class.is-docked')
  get isDockedHost(): boolean {
    return this.docked;
  }

  mascotX = 32;
  mascotY = 32;
  pose: MascotPose = 'idle';
  facingRight = true;
  isDraggingMascot = false;
  spriteRows: string[] = [];
  meowText = '';
  meowOffsetX = 14;
  meowOffsetY = 76;

  private isBrowser: boolean;
  private prefersReducedMotion = false;
  private edgeMargin = 0;
  private readonly devQuips = ['nya~', '-60% ms!', '.NET 8+ Ready', 'Redis HIT!', 'prrr~'];
  private quipIndex = 0;

  private get mascotWidth(): number {
    return this.compact ? 66 : 108;
  }

  private get mascotHeight(): number {
    return this.compact ? 44 : 72;
  }

  private animationFrameId: number | null = null;
  private behaviorTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private lastFrameTime = 0;
  private frameTimer = 0;
  private spriteFrameIndex = 0;

  private velocityX = 0;
  private velocityY = 0;
  private gravity = 1300;

  private isInAir = false;
  private pauseUntil = 0;

  private dragOffsetX = 0;
  private dragOffsetY = 0;
  private mouseReactionCooldownUntil = 0;
  private isPlayingWithMouse = false;
  private playIntervalId: ReturnType<typeof setInterval> | null = null;
  private playTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private meowTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private purrCooldownUntil = 0;
  private lastMouseX = 0;
  private lastMouseY = 0;

  constructor(
    @Inject(PLATFORM_ID) platformId: object,
    private readonly hostRef: ElementRef<HTMLElement>,
    private readonly cdr: ChangeDetectorRef
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    if (this.isBrowser) {
      this.prefersReducedMotion =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.mascotY = this.floorY;
      if (this.prefersReducedMotion) {
        this.pose = 'sit';
      }
    }
    this.updateSpriteRows();
  }

  ngOnChanges(): void {
    if (!this.isBrowser) return;
    queueMicrotask(() => {
      this.syncToBounds();
      this.cdr.markForCheck();
    });
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;

    this.syncToBounds();
    this.cdr.detectChanges();
    if (!this.prefersReducedMotion) {
      this.startBehaviorLoop();
      this.startAnimationLoop();
    }
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) return;

    if (this.animationFrameId !== null) cancelAnimationFrame(this.animationFrameId);
    if (this.behaviorTimeoutId) clearTimeout(this.behaviorTimeoutId);
    if (this.playIntervalId) clearInterval(this.playIntervalId);
    if (this.playTimeoutId) clearTimeout(this.playTimeoutId);
    if (this.meowTimeoutId) clearTimeout(this.meowTimeoutId);
  }

  onMascotPointerDown(event: PointerEvent): void {
    if (!this.isBrowser) return;

    event.preventDefault();
    this.triggerInteractiveQuip();

    if (this.prefersReducedMotion) {
      return;
    }

    this.isDraggingMascot = true;
    this.pose = 'watch';
    this.velocityX = 0;
    this.velocityY = 0;
    this.isInAir = false;

    const coords = this.toLocalCoords(event.clientX, event.clientY);
    this.dragOffsetX = coords.x - this.mascotX;
    this.dragOffsetY = coords.y - this.mascotY;
  }

  onMascotKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.triggerInteractiveQuip();
    }
  }

  onMascotMouseEnter(): void {
    if (!this.isBrowser || this.isDraggingMascot) return;
    if (!this.meowText) {
      this.triggerInteractiveQuip();
    }
  }

  triggerInteractiveQuip(): void {
    this.setMeowBubbleOffset();
    this.meowText = this.devQuips[this.quipIndex % this.devQuips.length];
    this.quipIndex += 1;
    if (!this.prefersReducedMotion && !this.isInAir && this.floorY > 6) {
      this.velocityY = -(this.docked ? 120 : 180);
      this.isInAir = true;
      this.pose = 'jump';
    }
    if (this.meowTimeoutId) clearTimeout(this.meowTimeoutId);
    this.meowTimeoutId = setTimeout(() => {
      this.meowText = '';
    }, 1600);
  }

  @HostListener('window:pointermove', ['$event'])
  onWindowPointerMove(event: PointerEvent): void {
    if (!this.isBrowser) return;

    if (!this.isDraggingMascot) {
      this.reactToMouse(event);
      return;
    }

    const coords = this.toLocalCoords(event.clientX, event.clientY);
    this.mascotX = this.clamp(coords.x - this.dragOffsetX, this.leftLimit, this.rightLimit);
    this.mascotY = this.clamp(coords.y - this.dragOffsetY, 0, this.floorY);
  }

  @HostListener('window:pointerup')
  onWindowPointerUp(): void {
    if (!this.isBrowser || !this.isDraggingMascot) return;

    this.isDraggingMascot = false;
    this.velocityY = this.mascotY < this.floorY ? 90 : 0;
    this.isInAir = this.mascotY < this.floorY;
    this.pose = this.isInAir ? 'fall' : 'sit';

    if (!this.isInAir) {
      this.pose = 'sit';
      this.pauseUntil = performance.now() + 700;
    }
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    if (!this.isBrowser) return;

    this.syncToBounds();
  }

  private startAnimationLoop(): void {
    const tick = (time: number): void => {
      if (!this.lastFrameTime) this.lastFrameTime = time;
      const dt = Math.min(0.05, (time - this.lastFrameTime) / 1000);
      this.lastFrameTime = time;

      if (!this.isDraggingMascot) {
        this.simulatePhysics(dt, time);
      }
      this.animateSprite(dt);
      this.updateSpriteRows();

      this.animationFrameId = requestAnimationFrame(tick);
    };

    this.animationFrameId = requestAnimationFrame(tick);
  }

  private simulatePhysics(dt: number, now: number): void {
    if (this.isInAir) {
      this.velocityY += this.gravity * dt;
      this.mascotY += this.velocityY * dt;
      this.mascotX += this.velocityX * dt;
      this.pose = this.velocityY < 0 ? 'jump' : 'fall';

      if (this.mascotY >= this.floorY) {
        this.mascotY = this.floorY;
        this.velocityY = 0;
        this.isInAir = false;
        this.pose = 'sit';
        this.pauseUntil = now + 900 + Math.random() * 900;
      }
    } else {
      this.mascotY = this.floorY;
      if (now < this.pauseUntil) {
        this.velocityX = 0;
      } else {
        this.mascotX += this.velocityX * dt;
      }
    }

    if (this.mascotX <= this.leftLimit) {
      this.mascotX = this.leftLimit;
      this.velocityX = Math.abs(this.velocityX);
      this.facingRight = true;
    } else if (this.mascotX >= this.rightLimit) {
      this.mascotX = this.rightLimit;
      this.velocityX = -Math.abs(this.velocityX);
      this.facingRight = false;
    }

    if (!this.isInAir && now >= this.pauseUntil) {
      this.pose = Math.abs(this.velocityX) > 10 ? 'walk' : 'idle';
    }
  }

  private startBehaviorLoop(): void {
    const choose = (): void => {
      if (!this.isDraggingMascot && !this.isInAir && !this.isPlayingWithMouse) {
        const r = Math.random();
        if (this.pose === 'lay' || this.pose === 'sit') {
          if (Math.random() < 0.45) this.sayPurr();
        } else if (Math.random() < 0.32) {
          this.sayMeow();
        }

        if (r < 0.34) {
          this.pose = 'idle';
          this.velocityX = 0;
          this.pauseUntil = performance.now() + 2600 + Math.random() * 3200;
        } else if (r < 0.5) {
          this.pose = 'sit';
          this.velocityX = 0;
          this.pauseUntil = performance.now() + 3400 + Math.random() * 3600;
        } else if (r < 0.62) {
          this.pose = 'lay';
          this.velocityX = 0;
          this.pauseUntil = performance.now() + 4200 + Math.random() * 4200;
        } else if (r < 0.93) {
          const speed = 24 + Math.random() * 30;
          const dir = Math.random() > 0.5 ? 1 : -1;
          this.velocityX = speed * dir;
          this.facingRight = dir > 0;
          this.pose = 'walk';
        } else {
          if (this.floorY <= 6) {
            this.pose = 'walk';
            const speed = 22 + Math.random() * 24;
            const dir = Math.random() > 0.5 ? 1 : -1;
            this.velocityX = speed * dir;
            this.facingRight = dir > 0;
          } else {
            const dir = Math.random() > 0.5 ? 1 : -1;
            this.velocityX = (26 + Math.random() * 28) * dir;
            this.velocityY = -(this.docked ? 150 : 260 + Math.random() * 90);
            this.facingRight = dir > 0;
            this.isInAir = true;
            this.pose = 'jump';
          }
        }
      }

      const nextMs = 1700 + Math.floor(Math.random() * 2200);
      this.behaviorTimeoutId = setTimeout(choose, nextMs);
    };

    this.behaviorTimeoutId = setTimeout(choose, 900);
  }

  private animateSprite(dt: number): void {
    this.frameTimer += dt;
    const frameDuration = this.pose === 'walk' ? 0.3 : this.pose === 'idle' ? 2.4 : this.pose === 'watch' ? 1 : 0.8;

    if (this.frameTimer < frameDuration) return;

    this.frameTimer = 0;
    const frameCount = this.pose === 'walk' || this.pose === 'watch' || this.pose === 'idle' ? 2 : 1;
    this.spriteFrameIndex = (this.spriteFrameIndex + 1) % frameCount;
    this.updateSpriteRows();
  }

  private updateSpriteRows(): void {
    this.spriteRows = this.buildSprite(this.pose, this.spriteFrameIndex);
  }

  private buildSprite(pose: MascotPose, frame: number): string[] {
    const canvas = Array.from({ length: 64 }, () => Array.from({ length: 96 }, () => '.'));
    const px = (x: number, y: number, value = 'K'): void => {
      if (x >= 0 && x < 96 && y >= 0 && y < 64) {
        canvas[y][x] = value;
      }
    };
    const rect = (x: number, y: number, w: number, h: number, value = 'K'): void => {
      for (let yy = y; yy < y + h; yy++) {
        for (let xx = x; xx < x + w; xx++) {
          px(xx, yy, value);
        }
      }
    };

    const bob = pose === 'walk' && frame === 1 ? -1 : 0;
    const y = bob;

    if (pose === 'lay') {
      this.drawTail(canvas, 11, 39, -1, true);
      this.drawBody(canvas, 25, 43, true);
      this.drawHead(canvas, 62, 35, true);
      rect(29, 55, 34, 2, 'K');
      return canvas.map(row => row.join(''));
    }

    if (pose === 'sit') {
      this.drawSittingCat(canvas);
      return canvas.map(row => row.join(''));
    }

    const tailLift = pose === 'walk' && frame === 1 ? -1 : pose === 'fall' ? -2 : 0;
    const headY = pose === 'jump' ? y - 1 : pose === 'fall' ? y + 1 : y;
    this.drawTail(canvas, 10, 37 + y, tailLift);
    this.drawBody(canvas, 24, 36 + y, false);
    this.drawHead(canvas, 60, 25 + headY, false, (pose === 'watch' || pose === 'idle') && frame === 1);

    if (pose === 'jump' || pose === 'fall') {
      rect(31, 54 + y, 8, 3, 'K');
      rect(50, 54 + y, 8, 3, 'K');
      rect(33, 54 + y, 4, 2, 'W');
      rect(52, 54 + y, 4, 2, 'W');
    } else if (pose === 'walk' && frame === 1) {
      rect(30, 51 + y, 5, 10, 'K');
      rect(55, 51 + y, 5, 10, 'K');
      rect(32, 53 + y, 2, 7, 'W');
      rect(57, 53 + y, 2, 7, 'W');
    } else {
      rect(32, 51 + y, 5, 10, 'K');
      rect(55, 51 + y, 5, 10, 'K');
      rect(34, 53 + y, 2, 7, 'W');
      rect(57, 53 + y, 2, 7, 'W');
    }

    return canvas.map(row => row.join(''));
  }

  private drawBody(canvas: string[][], x: number, y: number, laying: boolean, sitting = false): void {
    const px = (rx: number, ry: number, value = 'K'): void => {
      if (rx >= 0 && rx < 96 && ry >= 0 && ry < 64) canvas[ry][rx] = value;
    };
    const rect = (rx: number, ry: number, w: number, h: number, value = 'K'): void => {
      for (let yy = ry; yy < ry + h; yy++) for (let xx = rx; xx < rx + w; xx++) px(xx, yy, value);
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

  private drawHead(canvas: string[][], x: number, y: number, sleepy: boolean, looking = false): void {
    const px = (rx: number, ry: number, value = 'K'): void => {
      if (rx >= 0 && rx < 96 && ry >= 0 && ry < 64) canvas[ry][rx] = value;
    };
    const rect = (rx: number, ry: number, w: number, h: number, value = 'K'): void => {
      for (let yy = ry; yy < ry + h; yy++) for (let xx = rx; xx < rx + w; xx++) px(xx, yy, value);
    };
    rect(x + 5, y, 16, 1);
    rect(x + 2, y + 1, 22, 22);
    rect(x, y + 6, 26, 13);
    rect(x + 4, y - 6, 7, 8);
    rect(x + 17, y - 6, 7, 8);
    rect(x + 3, y + 4, 20, 16, 'W');
    rect(x + 5, y + 2, 15, 4, 'W');
    rect(x + 12, y + 15, 4, 3, 'W');
    rect(x + 6, y - 4, 2, 4, 'P');
    rect(x + 20, y - 4, 2, 4, 'P');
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
      if (rx >= 0 && rx < 96 && ry >= 0 && ry < 64) canvas[ry][rx] = value;
    };
    const rect = (rx: number, ry: number, w: number, h: number, value = 'K'): void => {
      for (let yy = ry; yy < ry + h; yy++) for (let xx = rx; xx < rx + w; xx++) px(xx, yy, value);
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

  private drawSittingCat(canvas: string[][]): void {
    const px = (x: number, y: number, value = 'K'): void => {
      if (x >= 0 && x < 96 && y >= 0 && y < 64) canvas[y][x] = value;
    };
    const rect = (x: number, y: number, w: number, h: number, value = 'K'): void => {
      for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) px(xx, yy, value);
    };

    this.drawTail(canvas, 11, 39, 0);
    rect(31, 34, 28, 25);
    rect(28, 40, 34, 16);
    rect(34, 36, 22, 21, 'W');
    rect(31, 43, 28, 11, 'W');
    rect(34, 54, 8, 8);
    rect(50, 54, 8, 8);
    rect(36, 55, 4, 5, 'W');
    rect(52, 55, 4, 5, 'W');
    this.drawHead(canvas, 57, 23, false);
  }

  private reactToMouse(event: PointerEvent): void {
    const coords = this.toLocalCoords(event.clientX, event.clientY);
    this.lastMouseX = coords.x;
    this.lastMouseY = coords.y;

    if (this.isInAir || this.isPlayingWithMouse || performance.now() < this.mouseReactionCooldownUntil) return;

    const centerX = this.mascotX + this.mascotWidth / 2;
    const centerY = this.mascotY + this.mascotHeight / 2;
    const deltaX = coords.x - centerX;
    const deltaY = coords.y - centerY;
    const distance = Math.hypot(deltaX, deltaY);

    if (distance > 92 || Math.abs(deltaY) > 72) return;

    if ((this.pose === 'sit' || this.pose === 'lay' || this.pose === 'idle') && performance.now() > this.purrCooldownUntil) {
      this.sayPurr();
      this.purrCooldownUntil = performance.now() + 2600;
    }

    this.mouseReactionCooldownUntil = performance.now() + 3600;
    this.facingRight = deltaX > 0;
    this.pose = 'watch';
    this.pauseUntil = performance.now() + 450;

    setTimeout(() => {
      if (this.isDraggingMascot || this.isInAir) return;

      this.playWithMouse();
    }, 260);
  }

  private playWithMouse(): void {
    if (this.isPlayingWithMouse) return;

    this.isPlayingWithMouse = true;
    this.pauseUntil = performance.now() + 3000;
    this.pounceTowardMouse(220, 34);

    this.playIntervalId = setInterval(() => {
      if (this.isDraggingMascot) return;
      if (this.isInAir) return;

      const centerX = this.mascotX + this.mascotWidth / 2;
      const centerY = this.mascotY + this.mascotHeight / 2;
      const deltaX = this.lastMouseX - centerX;
      const deltaY = this.lastMouseY - centerY;
      const distance = Math.hypot(deltaX, deltaY);

      if (distance < 110 && Math.abs(deltaY) < 84) {
        this.pounceTowardMouse(185 + Math.random() * 25, 24 + Math.random() * 10);
      } else {
        this.pose = 'watch';
        this.velocityX = 0;
      }
    }, 1150);

    this.playTimeoutId = setTimeout(() => {
      if (this.playIntervalId) {
        clearInterval(this.playIntervalId);
        this.playIntervalId = null;
      }

      this.isPlayingWithMouse = false;
      if (!this.isDraggingMascot && !this.isInAir) {
        this.pose = 'sit';
        this.velocityX = 0;
        this.pauseUntil = performance.now() + 1600;
      }
    }, 3000);
  }

  private pounceTowardMouse(lift: number, maxSpeed: number): void {
    const centerX = this.mascotX + this.mascotWidth / 2;
    const deltaX = this.lastMouseX - centerX;
    const direction = deltaX >= 0 ? 1 : -1;
    const speed = this.clamp(Math.abs(deltaX) * 0.85, 18, maxSpeed);

    this.velocityX = speed * direction;
    this.facingRight = direction > 0;
    if (this.floorY <= 6) {
      this.pose = 'walk';
      return;
    }
    this.velocityY = -(this.docked ? Math.min(lift, 145) : lift);
    this.isInAir = true;
    this.pose = 'jump';
  }

  private sayMeow(): void {
    const sounds = ['miau', 'meow', 'nya'];
    this.setMeowBubbleOffset();
    this.meowText = sounds[Math.floor(Math.random() * sounds.length)];
    if (this.meowTimeoutId) clearTimeout(this.meowTimeoutId);
    this.meowTimeoutId = setTimeout(() => {
      this.meowText = '';
    }, 1200);
  }

  private sayPurr(): void {
    const sounds = ['prrr', 'mrrr', 'brrrp'];
    this.setMeowBubbleOffset();
    this.meowText = sounds[Math.floor(Math.random() * sounds.length)];
    if (this.meowTimeoutId) clearTimeout(this.meowTimeoutId);
    this.meowTimeoutId = setTimeout(() => {
      this.meowText = '';
    }, 1400);
  }

  private setMeowBubbleOffset(): void {
    if (this.docked) {
      const spaceRight = this.viewportWidth - (this.mascotX + this.mascotWidth);
      this.meowOffsetX = spaceRight >= 58 ? this.mascotWidth + 6 : Math.max(-this.mascotX + 4, -52);
      this.meowOffsetY = 0;
      return;
    }
    const rawX = 2 + Math.floor(Math.random() * 44);
    const maxAllowedX = Math.max(0, this.viewportWidth - this.mascotX - 64);
    this.meowOffsetX = Math.min(rawX, maxAllowedX);
    this.meowOffsetY = 66 + Math.floor(Math.random() * 28);
  }

  private syncToBounds(): void {
    this.mascotX = this.clamp(this.mascotX, this.leftLimit, this.rightLimit);
    this.mascotY = this.floorY;
  }

  private toLocalCoords(clientX: number, clientY: number): { x: number; y: number } {
    if (!this.docked) {
      return { x: clientX, y: clientY };
    }
    const rect = this.hostRef.nativeElement.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  }

  private clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
  }

  private get viewportWidth(): number {
    if (!this.isBrowser) return 1280;
    if (this.docked) {
      const width = this.hostRef.nativeElement.clientWidth;
      return width > 0 ? width : 220;
    }
    return window.innerWidth;
  }

  private get viewportHeight(): number {
    if (!this.isBrowser) return 720;
    if (this.docked) {
      const height = this.hostRef.nativeElement.clientHeight;
      return height > 0 ? height : this.mascotHeight;
    }
    return window.innerHeight;
  }

  private get leftLimit(): number {
    return this.edgeMargin;
  }

  private get rightLimit(): number {
    return Math.max(this.leftLimit, this.viewportWidth - this.mascotWidth - this.edgeMargin);
  }

  private get floorY(): number {
    return Math.max(0, this.viewportHeight - this.mascotHeight - this.edgeMargin);
  }
}
