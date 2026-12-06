import { Injectable, OnDestroy, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface CatRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface CatTargetCommand {
  id: string;
  rect?: CatRect;
  quip: string;
  seq: number;
}

export interface CatActionEvent {
  quip: string;
  rect?: CatRect;
  jump: boolean;
  seq: number;
}

export interface CatLandingEvent {
  targetId: string;
  seq: number;
}

export type CatBehaviorState =
  | 'resting'
  | 'sitting'
  | 'strolling'
  | 'trotting'
  | 'sleeping'
  | 'grooming'
  | 'stretching'
  | 'tumbling'
  | 'crouching';

export type CatPose =
  | 'idle'
  | 'walk'
  | 'sit'
  | 'sleep'
  | 'lay'
  | 'watch'
  | 'jump'
  | 'fall'
  | 'groom'
  | 'stretch'
  | 'tumble'
  | 'crouch';

export type CatPetEmoteKind = 'groom' | 'stretch' | 'tumble';

export interface CatPetEmoteEvent {
  kind: CatPetEmoteKind;
  seq: number;
}

export interface CatPhysicsState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  state: CatBehaviorState;
  pose: CatPose;
  groundY: number;
  minX: number;
  maxX: number;
  isOnFloor: boolean;
  isAirborne: boolean;
  isDragging: boolean;
  perchedTargetId: string | null;
  squashScaleY: number;
  shadowDropPx: number;
  walkFrame: number;
  idleFrame: number;
}

interface CatPlatformTarget {
  id: string;
  element: HTMLElement | null;
  rect: CatRect;
  quip: string;
  readyAt: number;
  unhoveredAt: number | null;
}

interface PlatformMetrics {
  platformY: number;
  deckLeft: number;
  deckRight: number;
  landingX: number;
  isClimbable: boolean;
  isVisibleHorizontally: boolean;
}

export const CAT_PHYSICS = {
  GRAVITY: 1500,
  ACCEL: 820,
  FRICTION: 960,
  MAX_LEAP_VX: 520,
  MAX_JUMP_VX: 520,
  DROP_HOP_VY: -180,
  TAP_HOP_SPEED: 410,
  JUMP_CLEARANCE_PX: 28,
  MAX_DT: 0.033,
  EDGE_MARGIN: 12,
  BOTTOM_MARGIN: 12,
  MIN_PLATFORM_Y: 8,
  NAVBAR_SAFE_TOP: 72,
  MIN_VISIBLE_BOTTOM: 90,
  CATCH_PAD_X: 10,
  MIN_GROUND_Y: 80,
  HOVER_COMMIT_MS: 220,
  HOVER_COMMIT_IDLE_MS: 110,
  SWEEP_COOLDOWN_MS: 350,
  LEAVE_GRACE_MS: 1100,
  PERCH_STAY_MS: 3500,
  ARRIVAL_RADIUS: 8,
  FACING_DEADBAND_VX: 18,
  STROLL_SPEED_MIN: 55,
  STROLL_SPEED_MAX: 75,
  TROT_SPEED: 230,
  SQUASH_DURATION_SEC: 0.1,
  SQUASH_MIN_SCALE_Y: 0.92,
  LONG_IDLE_SLEEP_MS: 32000,
  CROUCH_DURATION_MS: 90,
  CROUCH_MIN_LEAP_PX: 48,
  GROOM_DURATION_MIN_MS: 2400,
  GROOM_DURATION_MAX_MS: 3800,
  STRETCH_DURATION_MS: 1200,
  TUMBLE_DURATION_MS: 650,
  BIG_DROP_TUMBLE_VY: 740,
  TUMBLE_COOLDOWN_MS: 10000,
  AUTONOMOUS_NAP_MIN_MS: 6500,
  AUTONOMOUS_NAP_MAX_MS: 9500
} as const;

export function moveToward(current: number, target: number, maxDelta: number): number {
  if (Math.abs(target - current) <= maxDelta) {
    return target;
  }
  return current + Math.sign(target - current) * maxDelta;
}

@Injectable({ providedIn: 'root' })
export class CatCompanionService implements OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private seqCounter = 0;

  readonly isPaused = signal(false);
  readonly isReducedMotion = signal(this.detectReducedMotion());
  readonly activeTargetId = signal<string | null>(null);
  readonly visitedIds = signal<ReadonlySet<string>>(new Set());
  readonly targetCommand = signal<CatTargetCommand | null>(null);
  readonly actionEvent = signal<CatActionEvent | null>(null);
  readonly landingEvent = signal<CatLandingEvent | null>(null);
  readonly petEmote = signal<CatPetEmoteEvent | null>(null);

  private viewportWidth = 1280;
  private viewportHeight = 720;
  private x = 32;
  private y = 636;
  private vx = 0;
  private vy = 0;
  private facing: 1 | -1 = -1;
  private state: CatBehaviorState = 'sitting';
  private pose: CatPose = 'sit';
  private isOnFloor = true;
  private isDragging = false;
  private isBallisticJump = false;
  private returningToFloor = false;
  private squashScaleY = 1;
  private landingSquashRemaining = 0;

  private lastFrameTime = 0;
  private walkPhase = 0;
  private walkFrame = 0;
  private idleTimer = 0;
  private idleFrame = 0;

  private stateEndAt = 0;
  private lastInteractionAt = 0;
  private lastTargetVisitAt = -Infinity;
  private lastTumbleAt = -Infinity;
  private wanderTargetX: number | null = null;
  private pendingWanderTargetX: number | null = null;
  private strollSpeed = 65;
  private isAutonomousNap = false;
  private perchedAt = 0;
  private perchedGroomed = false;
  private pendingJumpPlan: {
    targetId: string;
    vy: number;
    vx: number;
    landingX: number;
    readyAt: number;
    dropThroughId: string | null;
    dropThroughMinY: number;
  } | null = null;

  private pendingTarget: CatPlatformTarget | null = null;
  private committedTarget: CatPlatformTarget | null = null;
  private perchedPlatform: CatPlatformTarget | null = null;
  private dropThroughPlatformId: string | null = null;
  private dropThroughMinY = 0;

  private reducedMotionQuery: MediaQueryList | null = null;
  private readonly handleReducedMotionChange = (event: MediaQueryListEvent): void => {
    this.setReducedMotion(event.matches);
  };

  constructor() {
    const initialNow = this.now();
    this.lastInteractionAt = initialNow;
    this.stateEndAt = initialNow + 4200;

    if (this.isBrowser) {
      this.setViewport(window.innerWidth, window.innerHeight);
      this.x = Math.max(this.minX, this.maxX - 24);
      this.y = this.groundY;
      this.facing = -1;

      if (typeof window.matchMedia === 'function') {
        this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (typeof this.reducedMotionQuery.addEventListener === 'function') {
          this.reducedMotionQuery.addEventListener('change', this.handleReducedMotionChange);
        }
      }
    } else {
      this.setViewport(1280, 720);
      this.x = Math.max(this.minX, this.maxX - 24);
      this.y = this.groundY;
    }
  }

  ngOnDestroy(): void {
    if (this.reducedMotionQuery && typeof this.reducedMotionQuery.removeEventListener === 'function') {
      this.reducedMotionQuery.removeEventListener('change', this.handleReducedMotionChange);
    }
  }

  get catWidth(): number {
    return this.viewportWidth <= 640 ? 84 : 108;
  }

  get viewport(): { width: number; height: number } {
    return { width: this.viewportWidth, height: this.viewportHeight };
  }

  get catHeight(): number {
    return this.viewportWidth <= 640 ? 56 : 72;
  }

  get minX(): number {
    return CAT_PHYSICS.EDGE_MARGIN;
  }

  get maxX(): number {
    return Math.max(this.minX, this.viewportWidth - this.catWidth - CAT_PHYSICS.EDGE_MARGIN);
  }

  get groundY(): number {
    return Math.max(
      CAT_PHYSICS.MIN_GROUND_Y,
      this.viewportHeight - this.catHeight - CAT_PHYSICS.BOTTOM_MARGIN
    );
  }

  get physics(): CatPhysicsState {
    return {
      x: this.x,
      y: this.y,
      vx: this.vx,
      vy: this.vy,
      facing: this.facing,
      state: this.state,
      pose: this.pose,
      groundY: this.groundY,
      minX: this.minX,
      maxX: this.maxX,
      isOnFloor: this.isOnFloor,
      isAirborne: !this.isOnFloor,
      isDragging: this.isDragging,
      perchedTargetId: this.perchedPlatform?.id ?? null,
      squashScaleY: this.squashScaleY,
      shadowDropPx: this.computeShadowDropPx(),
      walkFrame: this.walkFrame,
      idleFrame: this.idleFrame
    };
  }

  setViewport(width: number, height: number): void {
    this.viewportWidth = Math.max(320, width);
    this.viewportHeight = Math.max(200, height);
    this.x = this.clamp(this.x, this.minX, this.maxX);

    if (!this.isDragging) {
      if (this.y > this.groundY || (this.isOnFloor && !this.perchedPlatform)) {
        this.y = this.groundY;
        this.vy = 0;
        this.isOnFloor = true;
      }
    } else {
      this.y = this.clamp(this.y, CAT_PHYSICS.MIN_PLATFORM_Y, this.groundY);
    }

    if (this.wanderTargetX !== null) {
      this.wanderTargetX = this.clamp(this.wanderTargetX, this.minX, this.maxX);
    }
  }

  setPositionForTest(x: number, y: number, vx = 0, vy = 0): void {
    this.x = this.clamp(x, this.minX, this.maxX);
    this.y = Math.min(y, this.groundY);
    this.vx = vx;
    this.vy = vy;
    this.perchedPlatform = null;
    this.pendingJumpPlan = null;
    this.pendingWanderTargetX = null;
    this.isAutonomousNap = false;
    this.isBallisticJump = false;
    this.returningToFloor = false;
    this.isOnFloor = this.y >= this.groundY && this.vy === 0;
    this.updatePose();
  }

  setReducedMotion(reduced: boolean): void {
    this.isReducedMotion.set(reduced);
    if (reduced) {
      this.resetMotionToCalmSeat();
    }
  }

  togglePause(): void {
    this.setPaused(!this.isPaused());
  }

  setPaused(paused: boolean): void {
    this.isPaused.set(paused);
    this.resetFrameClock();

    if (paused) {
      this.activeTargetId.set(null);
      this.targetCommand.set(null);
      this.resetMotionToCalmSeat();
      this.emitAction('zzz...', undefined, false);
    } else {
      const now = this.now();
      this.lastInteractionAt = now;
      this.state = 'sitting';
      this.pose = 'sit';
      this.y = this.groundY;
      this.isOnFloor = true;
      this.stateEndAt = now + 3600;
      this.emitAction('nya~!', undefined, true);
    }
  }

  visitTarget(
    id: string,
    target: HTMLElement | CatRect,
    quip: string,
    now = this.now()
  ): void {
    if (!id) {
      return;
    }

    this.activeTargetId.set(id);
    this.visitedIds.update((prev) => {
      if (prev.has(id)) {
        return prev;
      }
      const next = new Set(prev);
      next.add(id);
      return next;
    });

    if (this.isPaused()) {
      return;
    }

    const element = this.isHtmlElement(target) ? target : null;
    const rect = element ? this.emptyRect() : this.cloneRect(target as CatRect);

    this.seqCounter += 1;
    this.targetCommand.set({
      id,
      rect: element ? undefined : rect,
      quip,
      seq: this.seqCounter
    });

    this.lastInteractionAt = now;
    if (this.isReducedMotion()) {
      return;
    }

    if (this.perchedPlatform?.id === id) {
      this.perchedPlatform.element = element;
      if (!element) {
        this.perchedPlatform.rect = rect;
      }
      this.perchedPlatform.unhoveredAt = null;
      this.perchedPlatform.quip = quip;
    }

    if (this.committedTarget?.id === id) {
      this.committedTarget.element = element;
      if (!element) {
        this.committedTarget.rect = rect;
      }
      this.committedTarget.unhoveredAt = null;
      this.committedTarget.quip = quip;
    }

    const fromCalmFloorIdle =
      this.isOnFloor &&
      this.perchedPlatform === null &&
      this.committedTarget === null &&
      this.pendingTarget === null &&
      Math.abs(this.vx) <= 5 &&
      now - this.lastTargetVisitAt >= CAT_PHYSICS.SWEEP_COOLDOWN_MS &&
      (this.state === 'sitting' || this.state === 'resting' || this.state === 'sleeping');

    this.lastTargetVisitAt = now;

    const commitDelay = fromCalmFloorIdle
      ? CAT_PHYSICS.HOVER_COMMIT_IDLE_MS
      : CAT_PHYSICS.HOVER_COMMIT_MS;

    this.pendingTarget = {
      id,
      element,
      rect,
      quip,
      readyAt: now + commitDelay,
      unhoveredAt: null
    };
  }

  leaveTarget(id: string, now = this.now()): void {
    if (this.activeTargetId() === id) {
      this.activeTargetId.set(null);
    }
    if (this.pendingTarget?.id === id) {
      this.pendingTarget = null;
    }
    if (this.committedTarget?.id === id) {
      this.committedTarget.unhoveredAt ??= now;
    }
    if (this.perchedPlatform?.id === id) {
      this.perchedPlatform.unhoveredAt ??= now;
    }
  }

  clearTarget(): void {
    this.activeTargetId.set(null);
    this.targetCommand.set(null);
    this.pendingTarget = null;
    this.committedTarget = null;
    this.perchedPlatform = null;
  }

  notifyAction(quip: string, rect?: CatRect, now = this.now()): void {
    if (this.isPaused()) {
      return;
    }
    this.lastInteractionAt = now;
    if (rect && !this.isReducedMotion() && this.isOnFloor) {
      const cloned = this.cloneRect(rect);
      this.pendingTarget = null;
      this.committedTarget = {
        id: '__action__',
        element: null,
        rect: cloned,
        quip,
        readyAt: now,
        unhoveredAt: null
      };
      this.state = 'trotting';
    }
    this.emitAction(quip, rect, true);
  }

  isVisited(id: string): boolean {
    return this.visitedIds().has(id);
  }

  hop(liftSpeed: number = CAT_PHYSICS.TAP_HOP_SPEED, now = this.now()): void {
    if (this.isPaused() || this.isReducedMotion() || this.isDragging || !this.isOnFloor) {
      return;
    }
    this.lastInteractionAt = now;
    this.pendingJumpPlan = null;
    this.pendingWanderTargetX = null;
    this.isAutonomousNap = false;
    if (
      this.state === 'sleeping' ||
      this.state === 'grooming' ||
      this.state === 'stretching' ||
      this.state === 'tumbling' ||
      this.state === 'crouching'
    ) {
      this.state = 'sitting';
      this.stateEndAt = now + 3600;
    }
    this.vy = -Math.abs(liftSpeed);
    this.isOnFloor = false;
    this.isBallisticJump = false;
    this.perchedPlatform = null;
    this.pose = 'jump';
  }

  triggerGroom(now = this.now()): void {
    if (this.isPaused() || this.isReducedMotion() || this.isDragging || !this.isOnFloor) {
      return;
    }
    this.pendingJumpPlan = null;
    this.pendingWanderTargetX = null;
    this.isAutonomousNap = false;
    this.vx = 0;
    this.state = 'grooming';
    this.stateEndAt =
      now + this.randomRange(CAT_PHYSICS.GROOM_DURATION_MIN_MS, CAT_PHYSICS.GROOM_DURATION_MAX_MS);
    this.pose = 'groom';
    this.emitPetEmote('groom');
  }

  triggerStretch(now = this.now(), wanderTargetX: number | null = null): void {
    if (this.isPaused() || this.isReducedMotion() || this.isDragging || !this.isOnFloor) {
      return;
    }
    this.pendingJumpPlan = null;
    this.isAutonomousNap = false;
    this.vx = 0;
    this.pendingWanderTargetX =
      wanderTargetX !== null ? this.clamp(wanderTargetX, this.minX, this.maxX) : null;
    this.state = 'stretching';
    this.stateEndAt = now + CAT_PHYSICS.STRETCH_DURATION_MS;
    this.pose = 'stretch';
    this.emitPetEmote('stretch');
  }

  triggerTumble(now = this.now()): void {
    if (this.isPaused() || this.isReducedMotion() || this.isDragging || !this.isOnFloor) {
      return;
    }
    this.triggerTumbleInternal(now);
  }

  triggerSleep(now = this.now()): void {
    if (this.isPaused() || this.isReducedMotion() || this.isDragging || !this.isOnFloor) {
      return;
    }
    this.pendingJumpPlan = null;
    this.pendingWanderTargetX = null;
    this.vx = 0;
    this.state = 'sleeping';
    this.isAutonomousNap = true;
    this.stateEndAt =
      now + this.randomRange(CAT_PHYSICS.AUTONOMOUS_NAP_MIN_MS, CAT_PHYSICS.AUTONOMOUS_NAP_MAX_MS);
    this.pose = 'sleep';
  }

  beginDrag(): void {
    if (this.isPaused() || this.isReducedMotion()) {
      return;
    }
    this.isDragging = true;
    this.pendingTarget = null;
    this.committedTarget = null;
    this.perchedPlatform = null;
    this.wanderTargetX = null;
    this.pendingWanderTargetX = null;
    this.pendingJumpPlan = null;
    this.isAutonomousNap = false;
    this.dropThroughPlatformId = null;
    this.isBallisticJump = false;
    this.returningToFloor = false;
    this.vx = 0;
    this.vy = 0;
    this.isOnFloor = false;
    this.landingSquashRemaining = 0;
    this.squashScaleY = 1;
    this.pose = 'watch';
  }

  moveDrag(x: number, y: number): void {
    if (!this.isDragging) {
      return;
    }
    this.x = this.clamp(x, this.minX, this.maxX);
    this.y = this.clamp(y, CAT_PHYSICS.MIN_PLATFORM_Y, this.groundY);
  }

  endDrag(now = this.now()): void {
    if (!this.isDragging) {
      return;
    }
    this.isDragging = false;
    this.lastInteractionAt = now;
    this.vx = 0;
    this.vy = 0;
    this.isBallisticJump = false;
    if (this.y < this.groundY) {
      this.isOnFloor = false;
      this.pose = 'fall';
    } else {
      this.y = this.groundY;
      this.isOnFloor = true;
      this.state = 'sitting';
      this.stateEndAt = now + 3500;
      this.pose = 'sit';
    }
  }

  acknowledgeCursorNear(cursorX: number, now = this.now()): void {
    if (
      this.isPaused() ||
      this.isReducedMotion() ||
      this.isDragging ||
      !this.isOnFloor ||
      this.committedTarget ||
      this.pendingTarget
    ) {
      return;
    }
    this.lastInteractionAt = now;
    const catCenterX = this.x + this.catWidth / 2;
    const dx = cursorX - catCenterX;
    if (Math.abs(dx) > 16) {
      this.facing = dx > 0 ? 1 : -1;
    }
    if (this.state === 'sleeping' || this.state === 'grooming' || this.state === 'stretching') {
      this.isAutonomousNap = false;
      this.pendingWanderTargetX = null;
      this.state = 'sitting';
    }
    if (this.state === 'sitting' || this.state === 'resting') {
      this.stateEndAt = Math.max(this.stateEndAt, now + 2200);
      this.pose = 'watch';
    }
  }

  resetFrameClock(): void {
    this.lastFrameTime = 0;
  }

  tick(now: number): void {
    if (this.isPaused() || this.isReducedMotion()) {
      this.lastFrameTime = 0;
      return;
    }
    if (this.lastFrameTime === 0) {
      this.lastFrameTime = now;
      return;
    }
    const rawDt = (now - this.lastFrameTime) / 1000;
    this.lastFrameTime = now;
    this.step(rawDt, now);
  }

  step(rawDtSeconds: number, now = this.now()): void {
    if (this.isPaused() || this.isReducedMotion()) {
      this.resetMotionToCalmSeat();
      return;
    }
    if (this.isDragging) {
      this.pose = 'watch';
      return;
    }

    const dt = Number.isFinite(rawDtSeconds)
      ? Math.min(Math.max(rawDtSeconds, 0), CAT_PHYSICS.MAX_DT)
      : 0;
    if (dt === 0) {
      return;
    }

    this.syncActivePlatformTrackers(now);
    this.commitReadyTarget(now);
    this.stepCharacterBody2D(dt, now);
    this.stepVerticalAndOneWay(dt, now);
    this.stepSpriteKinematics(dt);
    this.stepAutonomousBehavior(now);
    this.updatePose();
  }

  private syncActivePlatformTrackers(now: number): void {
    if (this.perchedPlatform) {
      const refreshed = this.refreshTargetRect(this.perchedPlatform);
      if (!refreshed) {
        this.detachFromPerchedPlatform(true);
      } else {
        const metrics = this.computePlatformMetrics(this.perchedPlatform.rect);
        const scrollDropDelta = metrics.platformY - this.y;
        const stillOverDeck = this.catOverlapsLandingZone(this.x, this.perchedPlatform.rect);

        if (!metrics.isClimbable || !stillOverDeck || scrollDropDelta > 16) {
          this.detachFromPerchedPlatform(true);
        } else {
          this.y = metrics.platformY;
          this.vy = 0;
          this.isOnFloor = true;

          const unhoveredAt = this.perchedPlatform.unhoveredAt;
          if (
            unhoveredAt !== null &&
            now - unhoveredAt >= CAT_PHYSICS.PERCH_STAY_MS &&
            this.pendingTarget === null
          ) {
            this.hopOffPlatform(this.perchedPlatform.id, now);
          } else if (
            !this.perchedGroomed &&
            this.state === 'sitting' &&
            Math.abs(this.vx) <= 2 &&
            now - this.perchedAt >= 2400 &&
            Math.random() < 0.35
          ) {
            this.perchedGroomed = true;
            this.state = 'grooming';
            this.stateEndAt = now + 1500;
            this.emitPetEmote('groom');
          }
        }
      }
    }

    if (this.committedTarget) {
      const refreshed = this.refreshTargetRect(this.committedTarget);
      if (!refreshed) {
        if (this.perchedPlatform?.id === this.committedTarget.id) {
          this.detachFromPerchedPlatform(true);
        }
        this.committedTarget = null;
        if (this.state === 'trotting') {
          this.state = 'sitting';
          this.stateEndAt = now + 2400;
        }
      } else if (
        this.committedTarget.unhoveredAt !== null &&
        now - this.committedTarget.unhoveredAt >= CAT_PHYSICS.LEAVE_GRACE_MS &&
        this.perchedPlatform?.id !== this.committedTarget.id &&
        this.isOnFloor
      ) {
        // Hover left before the cat launched onto the card; cancel approach calmly.
        this.committedTarget = null;
        if (this.state === 'trotting') {
          this.state = 'sitting';
          this.stateEndAt = now + this.randomRange(2800, 5200);
        }
      }
    }
  }

  private commitReadyTarget(now: number): void {
    // Mid-Air Lock: never switch targets while airborne!
    if (!this.isOnFloor || !this.pendingTarget || now < this.pendingTarget.readyAt) {
      return;
    }

    if (!this.refreshTargetRect(this.pendingTarget)) {
      this.pendingTarget = null;
      return;
    }

    this.committedTarget = this.pendingTarget;
    this.pendingTarget = null;
    this.wanderTargetX = null;
    this.pendingWanderTargetX = null;
    this.pendingJumpPlan = null;
    this.isAutonomousNap = false;
    this.returningToFloor = false;
    this.state = 'trotting';
    this.lastInteractionAt = now;
  }

  private stepCharacterBody2D(dt: number, now: number): void {
    if (!this.isOnFloor) {
      if (
        this.isBallisticJump &&
        this.vy > 0 &&
        this.committedTarget &&
        this.committedTarget.id !== this.dropThroughPlatformId &&
        !this.returningToFloor
      ) {
        const metrics = this.computePlatformMetrics(this.committedTarget.rect);
        if (
          metrics.isClimbable &&
          !this.catOverlapsLandingZone(this.x, this.committedTarget.rect)
        ) {
          const disc = Math.max(
            0,
            this.vy * this.vy + 2 * CAT_PHYSICS.GRAVITY * Math.max(0, metrics.platformY - this.y)
          );
          const remTime = Math.max(0.04, (-this.vy + Math.sqrt(disc)) / CAT_PHYSICS.GRAVITY);
          const desiredVx = this.clamp(
            (metrics.landingX - this.x) / remTime,
            -CAT_PHYSICS.MAX_LEAP_VX,
            CAT_PHYSICS.MAX_LEAP_VX
          );
          if (Math.sign(desiredVx) === Math.sign(metrics.landingX - this.x)) {
            this.vx = moveToward(this.vx, desiredVx, CAT_PHYSICS.ACCEL * 1.5 * dt);
          }
        }
      } else if (!this.isBallisticJump) {
        this.vx = moveToward(this.vx, 0, CAT_PHYSICS.FRICTION * 0.15 * dt);
      }
      this.integrateHorizontal(dt);
      return;
    }

    if (this.state === 'tumbling') {
      this.vx = moveToward(this.vx, 0, CAT_PHYSICS.FRICTION * 0.75 * dt);
      if (Math.abs(this.vx) <= 4) {
        this.vx = 0;
      }
      if (now >= this.stateEndAt) {
        this.state = this.committedTarget ? 'trotting' : 'sitting';
        this.stateEndAt = now + this.randomRange(2400, 4800);
      }
      this.integrateHorizontal(dt);
      if (this.isOnFloor && this.perchedPlatform) {
        if (!this.catOverlapsLandingZone(this.x, this.perchedPlatform.rect)) {
          this.perchedPlatform = null;
          this.isOnFloor = false;
        }
      }
      return;
    }

    if (this.committedTarget) {
      const metrics = this.computePlatformMetrics(this.committedTarget.rect);
      const targetY = metrics.isClimbable ? metrics.platformY : this.groundY;

      if (this.pendingJumpPlan && this.pendingJumpPlan.targetId === this.committedTarget.id) {
        this.vx = 0;
        this.state = 'crouching';
        if (now >= this.pendingJumpPlan.readyAt) {
          const plan = this.pendingJumpPlan;
          this.pendingJumpPlan = null;
          if (plan.dropThroughId) {
            this.dropThroughPlatformId = plan.dropThroughId;
            this.dropThroughMinY = plan.dropThroughMinY;
          }
          this.state = 'trotting';
          this.executeBallisticJump(plan.vy, plan.vx, plan.landingX);
        }
        return;
      }
      this.pendingJumpPlan = null;

      if (this.perchedPlatform?.id === this.committedTarget.id) {
        const arrived = this.steerTowardX(metrics.landingX, CAT_PHYSICS.TROT_SPEED, dt);
        if (arrived) {
          if (this.state !== 'grooming') {
            this.state = 'sitting';
            this.stateEndAt = now + CAT_PHYSICS.PERCH_STAY_MS;
          } else if (now >= this.stateEndAt) {
            this.state = 'sitting';
            this.stateEndAt = now + CAT_PHYSICS.PERCH_STAY_MS;
          }
        }
      } else if (metrics.isClimbable && targetY < this.y - 6) {
        const jumpPlan = this.planBallisticJump(this.x, this.y, metrics.landingX, targetY);
        const maxReach = CAT_PHYSICS.MAX_LEAP_VX * jumpPlan.flightTime * 0.92;
        const atBoundaryEdge =
          (this.x <= this.minX + 2 && metrics.landingX <= this.x) ||
          (this.x >= this.maxX - 2 && metrics.landingX >= this.x);

        if (Math.abs(metrics.landingX - this.x) <= maxReach || atBoundaryEdge) {
          const leapHeight = Math.abs(this.y - targetY);
          const dropThroughId = this.perchedPlatform?.id ?? null;
          const dropThroughMinY = this.y + 8;

          if (leapHeight >= CAT_PHYSICS.CROUCH_MIN_LEAP_PX) {
            if (Math.abs(metrics.landingX - this.x) > 4) {
              this.facing = metrics.landingX > this.x ? 1 : -1;
            }
            this.vx = 0;
            this.state = 'crouching';
            this.pendingJumpPlan = {
              targetId: this.committedTarget.id,
              vy: jumpPlan.vy,
              vx: jumpPlan.vx,
              landingX: metrics.landingX,
              readyAt: now + CAT_PHYSICS.CROUCH_DURATION_MS,
              dropThroughId,
              dropThroughMinY
            };
            return;
          }

          if (dropThroughId) {
            this.dropThroughPlatformId = dropThroughId;
            this.dropThroughMinY = dropThroughMinY;
          }
          this.executeBallisticJump(jumpPlan.vy, jumpPlan.vx, metrics.landingX);
          return;
        }

        this.steerTowardX(metrics.landingX, CAT_PHYSICS.TROT_SPEED, dt, now);
      } else if (
        this.perchedPlatform !== null &&
        ((metrics.isClimbable && targetY > this.y + 6) ||
          (!metrics.isClimbable && this.y < this.groundY - 6))
      ) {
        const dropTargetY = metrics.isClimbable ? targetY : this.groundY;
        const dropPlan = this.planBallisticJump(
          this.x,
          this.y,
          metrics.landingX,
          dropTargetY,
          CAT_PHYSICS.DROP_HOP_VY
        );
        const maxReach = CAT_PHYSICS.MAX_LEAP_VX * dropPlan.flightTime * 0.92;
        if (!metrics.isClimbable || Math.abs(metrics.landingX - this.x) <= maxReach) {
          this.executeDropHop(metrics.landingX, dropTargetY, dropPlan);
          return;
        }
        this.steerTowardX(metrics.landingX, CAT_PHYSICS.TROT_SPEED, dt, now);
      } else if (
        this.perchedPlatform !== null &&
        this.perchedPlatform.id !== this.committedTarget.id &&
        metrics.isClimbable
      ) {
        const jumpPlan = this.planBallisticJump(this.x, this.y, metrics.landingX, targetY);
        const maxReach = CAT_PHYSICS.MAX_LEAP_VX * jumpPlan.flightTime * 0.92;
        if (Math.abs(metrics.landingX - this.x) <= maxReach) {
          this.dropThroughPlatformId = this.perchedPlatform.id;
          this.dropThroughMinY = this.y + 8;
          this.executeBallisticJump(jumpPlan.vy, jumpPlan.vx, metrics.landingX);
          return;
        }
        this.steerTowardX(metrics.landingX, CAT_PHYSICS.TROT_SPEED, dt, now);
      } else {
        const arrived = this.steerTowardX(metrics.landingX, CAT_PHYSICS.TROT_SPEED, dt, now);
        if (arrived) {
          if (metrics.isClimbable && Math.abs(targetY - this.y) <= 6) {
            this.y = targetY;
            this.perchedPlatform = this.committedTarget;
            this.perchedAt = now;
            this.perchedGroomed = false;
            this.emitLanding(this.committedTarget.id);
          } else if (this.y >= this.groundY - 1) {
            this.committedTarget = null;
          }
          this.state = 'sitting';
          this.stateEndAt = now + this.randomRange(3000, 6500);
        }
      }
    } else if (this.state === 'strolling' && this.wanderTargetX !== null) {
      const arrived = this.steerTowardX(this.wanderTargetX, this.strollSpeed, dt, now);
      if (arrived) {
        this.wanderTargetX = null;
        this.state = Math.random() < 0.65 ? 'sitting' : 'resting';
        this.stateEndAt = now + this.randomRange(3000, 7000);
      }
    } else {
      this.vx = moveToward(this.vx, 0, CAT_PHYSICS.FRICTION * dt);
      if (Math.abs(this.vx) <= 2) {
        this.vx = 0;
      }
    }

    this.integrateHorizontal(dt);

    if (this.isOnFloor && this.perchedPlatform) {
      if (!this.catOverlapsLandingZone(this.x, this.perchedPlatform.rect)) {
        this.perchedPlatform = null;
        this.isOnFloor = false;
      }
    }
  }

  private steerTowardX(targetX: number, maxSpeed: number, dt: number, now?: number): boolean {
    const dist = targetX - this.x;
    const absDist = Math.abs(dist);
    const stopDist = (this.vx * this.vx) / (2 * CAT_PHYSICS.FRICTION);

    if (absDist <= CAT_PHYSICS.ARRIVAL_RADIUS) {
      this.vx = moveToward(this.vx, 0, CAT_PHYSICS.FRICTION * dt);
      if (Math.abs(this.vx) <= 12) {
        this.vx = 0;
        return true;
      }
      return false;
    }

    if (
      absDist <= stopDist + CAT_PHYSICS.ARRIVAL_RADIUS &&
      Math.sign(this.vx) === Math.sign(dist)
    ) {
      this.vx = moveToward(this.vx, 0, CAT_PHYSICS.FRICTION * dt);
      return false;
    }

    const desiredVx = Math.sign(dist) * maxSpeed;
    if (
      now !== undefined &&
      Math.abs(this.vx) >= 160 &&
      Math.sign(desiredVx) !== Math.sign(this.vx) &&
      this.isOnFloor &&
      !this.perchedPlatform &&
      !this.pendingJumpPlan &&
      now - this.lastTumbleAt >= CAT_PHYSICS.TUMBLE_COOLDOWN_MS &&
      Math.random() < 0.14
    ) {
      this.triggerTumbleInternal(now);
      return false;
    }

    const rate =
      this.vx === 0 || Math.sign(desiredVx) === Math.sign(this.vx)
        ? CAT_PHYSICS.ACCEL
        : CAT_PHYSICS.FRICTION;
    this.vx = moveToward(this.vx, desiredVx, rate * dt);
    return false;
  }

  private integrateHorizontal(dt: number): void {
    this.x += this.vx * dt;

    if (this.x <= this.minX) {
      this.x = this.minX;
      if (this.vx < 0) {
        this.vx = 0;
      }
      if (
        this.state === 'strolling' &&
        this.wanderTargetX !== null &&
        this.wanderTargetX <= this.minX
      ) {
        this.wanderTargetX = null;
        this.state = 'sitting';
      }
    } else if (this.x >= this.maxX) {
      this.x = this.maxX;
      if (this.vx > 0) {
        this.vx = 0;
      }
      if (
        this.state === 'strolling' &&
        this.wanderTargetX !== null &&
        this.wanderTargetX >= this.maxX
      ) {
        this.wanderTargetX = null;
        this.state = 'sitting';
      }
    }
  }

  private stepVerticalAndOneWay(dt: number, now: number): void {
    const floor = this.groundY;

    if (!this.isOnFloor || this.vy !== 0) {
      const prevY = this.y;
      const nextVy = this.vy + CAT_PHYSICS.GRAVITY * dt;
      const nextY = prevY + 0.5 * (this.vy + nextVy) * dt;
      this.vy = nextVy;

      if (this.dropThroughPlatformId && nextY > this.dropThroughMinY) {
        this.dropThroughPlatformId = null;
      }

      if (
        this.vy >= 0 &&
        !this.returningToFloor &&
        this.committedTarget &&
        this.committedTarget.id !== this.dropThroughPlatformId
      ) {
        const metrics = this.computePlatformMetrics(this.committedTarget.rect);
        if (
          metrics.isClimbable &&
          prevY <= metrics.platformY + 8 &&
          nextY >= metrics.platformY &&
          this.catOverlapsLandingZone(this.x, this.committedTarget.rect)
        ) {
          const impactVy = this.vy;
          this.y = metrics.platformY;
          this.vy = 0;
          this.vx = 0;
          this.isOnFloor = true;
          this.isBallisticJump = false;
          this.dropThroughPlatformId = null;
          this.perchedPlatform = this.committedTarget;
          this.perchedAt = now;
          this.perchedGroomed = false;
          this.state = 'sitting';
          this.stateEndAt = now + CAT_PHYSICS.PERCH_STAY_MS;
          if (impactVy > 60) {
            this.landingSquashRemaining = CAT_PHYSICS.SQUASH_DURATION_SEC;
          }
          this.emitLanding(this.committedTarget.id);
          this.updateLandingSquash(dt);
          return;
        }
      }

      if (nextY >= floor) {
        const impactVy = this.vy;
        this.y = floor;
        this.vy = 0;
        if (this.isBallisticJump || this.returningToFloor) {
          this.vx = 0;
        }
        this.isOnFloor = true;
        this.isBallisticJump = false;
        this.returningToFloor = false;
        this.dropThroughPlatformId = null;
        this.perchedPlatform = null;
        if (
          impactVy >= CAT_PHYSICS.BIG_DROP_TUMBLE_VY &&
          now - this.lastTumbleAt >= CAT_PHYSICS.TUMBLE_COOLDOWN_MS &&
          Math.random() < 0.48
        ) {
          this.triggerTumbleInternal(now);
        } else if (!this.committedTarget) {
          this.state = 'sitting';
          this.stateEndAt = now + this.randomRange(2800, 6000);
        }
        if (impactVy > 60) {
          this.landingSquashRemaining = CAT_PHYSICS.SQUASH_DURATION_SEC;
        }
      } else {
        this.y = nextY;
        this.isOnFloor = false;
      }
    } else if (!this.perchedPlatform) {
      this.y = floor;
      this.vy = 0;
      this.isOnFloor = true;
    }

    this.updateLandingSquash(dt);
  }

  private updateLandingSquash(dt: number): void {
    if (this.landingSquashRemaining > 0) {
      this.landingSquashRemaining = Math.max(0, this.landingSquashRemaining - dt);
      const ratio = this.landingSquashRemaining / CAT_PHYSICS.SQUASH_DURATION_SEC;
      this.squashScaleY = 1 - (1 - CAT_PHYSICS.SQUASH_MIN_SCALE_Y) * ratio;
    } else {
      this.squashScaleY = 1;
    }
  }

  private stepSpriteKinematics(dt: number): void {
    if (this.isOnFloor) {
      if (this.vx > CAT_PHYSICS.FACING_DEADBAND_VX) {
        this.facing = 1;
      } else if (this.vx < -CAT_PHYSICS.FACING_DEADBAND_VX) {
        this.facing = -1;
      }
    }

    if (this.isOnFloor && Math.abs(this.vx) > 10 && this.state !== 'tumbling') {
      this.walkPhase += (Math.abs(this.vx) * dt) / 7;
      this.walkFrame = Math.floor(this.walkPhase) % 4;
    } else {
      const frameInterval =
        this.state === 'crouching'
          ? 0.045
          : this.state === 'tumbling'
            ? 0.16
            : this.state === 'grooming'
              ? 0.38
              : 0.85;
      this.idleTimer += dt;
      if (this.idleTimer >= frameInterval) {
        this.idleTimer = 0;
        this.idleFrame = (this.idleFrame + 1) % 4;
      }
    }
  }

  private stepAutonomousBehavior(now: number): void {
    if (
      !this.isOnFloor ||
      this.perchedPlatform !== null ||
      this.committedTarget !== null ||
      this.pendingTarget !== null ||
      this.activeTargetId() !== null ||
      this.state === 'trotting' ||
      this.state === 'strolling' ||
      this.state === 'crouching' ||
      this.state === 'tumbling'
    ) {
      return;
    }

    if (this.state === 'sleeping' && !this.isAutonomousNap) {
      return;
    }

    if (now < this.stateEndAt) {
      return;
    }

    if (this.state === 'sleeping' && this.isAutonomousNap) {
      this.isAutonomousNap = false;
      this.state = 'sitting';
      this.stateEndAt = now + this.randomRange(2800, 5200);
      return;
    }

    if (this.state === 'stretching') {
      if (this.pendingWanderTargetX !== null && this.maxX - this.minX > 48) {
        this.wanderTargetX = this.pendingWanderTargetX;
        this.pendingWanderTargetX = null;
        this.strollSpeed = this.randomRange(
          CAT_PHYSICS.STROLL_SPEED_MIN,
          CAT_PHYSICS.STROLL_SPEED_MAX
        );
        this.state = 'strolling';
      } else {
        this.pendingWanderTargetX = null;
        this.state = 'sitting';
        this.stateEndAt = now + this.randomRange(2600, 4800);
      }
      return;
    }

    if (this.state === 'grooming') {
      this.state = 'sitting';
      this.stateEndAt = now + this.randomRange(2800, 5500);
      return;
    }

    if (now - this.lastInteractionAt >= CAT_PHYSICS.LONG_IDLE_SLEEP_MS) {
      this.isAutonomousNap = false;
      this.state = 'sleeping';
      this.pose = 'sleep';
      return;
    }

    const roll = Math.random();
    if (roll < 0.48 && this.maxX - this.minX > 48) {
      const nextTarget = this.pickWanderTargetX();
      if (Math.random() < 0.65) {
        this.triggerStretch(now, nextTarget);
      } else {
        this.wanderTargetX = nextTarget;
        this.strollSpeed = this.randomRange(
          CAT_PHYSICS.STROLL_SPEED_MIN,
          CAT_PHYSICS.STROLL_SPEED_MAX
        );
        this.state = 'strolling';
      }
    } else if (roll < 0.72) {
      this.triggerGroom(now);
    } else if (roll < 0.84) {
      this.triggerSleep(now);
    } else {
      this.state = this.state === 'sitting' ? 'resting' : 'sitting';
      this.stateEndAt = now + this.randomRange(3000, 6200);
    }
  }

  private updatePose(): void {
    if (this.isDragging) {
      this.pose = 'watch';
      return;
    }
    if (!this.isOnFloor) {
      if (this.vy < -20) {
        this.pose = 'jump';
        return;
      }
      if (this.vy > 20) {
        this.pose = 'fall';
        return;
      }
      this.pose = this.vy < 0 && this.pose === 'jump' ? 'jump' : 'fall';
      return;
    }
    if (this.state === 'tumbling') {
      this.pose = 'tumble';
      return;
    }
    if (this.state === 'crouching') {
      this.pose = 'crouch';
      return;
    }
    if (this.state === 'stretching') {
      this.pose = 'stretch';
      return;
    }
    if (this.state === 'grooming') {
      this.pose = 'groom';
      return;
    }
    if (Math.abs(this.vx) > 10) {
      this.pose = 'walk';
      return;
    }
    if (this.state === 'sleeping') {
      this.pose = 'sleep';
      return;
    }
    if (this.perchedPlatform !== null) {
      this.pose = 'sit';
      return;
    }
    if (this.activeTargetId() !== null) {
      this.pose = 'watch';
      return;
    }
    this.pose = this.state === 'sitting' ? 'sit' : 'idle';
  }

  private planBallisticJump(
    fromX: number,
    fromY: number,
    landingX: number,
    platformY: number,
    initialVy?: number
  ): { vy: number; vx: number; flightTime: number } {
    let vy: number;
    if (initialVy !== undefined) {
      vy = initialVy;
    } else {
      const dx = Math.abs(landingX - fromX);
      const horizontalArcBoost =
        platformY >= fromY - 24 && dx > 120 ? Math.min(44, (dx - 120) * 0.12) : 0;
      const heightToClear =
        Math.max(0, fromY - platformY) + CAT_PHYSICS.JUMP_CLEARANCE_PX + horizontalArcBoost;
      vy = -Math.sqrt(2 * CAT_PHYSICS.GRAVITY * heightToClear);
    }

    const discriminant = Math.max(
      0,
      vy * vy + 2 * CAT_PHYSICS.GRAVITY * (platformY - fromY)
    );
    const tFlight = Math.max(0.06, (-vy + Math.sqrt(discriminant)) / CAT_PHYSICS.GRAVITY);
    const vx = this.clamp(
      (landingX - fromX) / tFlight,
      -CAT_PHYSICS.MAX_LEAP_VX,
      CAT_PHYSICS.MAX_LEAP_VX
    );
    return { vy, vx, flightTime: tFlight };
  }

  private executeBallisticJump(vy: number, vx: number, landingX: number): void {
    this.vy = vy;
    this.vx = vx;
    if (Math.abs(vx) > CAT_PHYSICS.FACING_DEADBAND_VX) {
      this.facing = vx > 0 ? 1 : -1;
    } else if (Math.abs(landingX - this.x) > 4) {
      this.facing = landingX > this.x ? 1 : -1;
    }
    this.perchedPlatform = null;
    this.isOnFloor = false;
    this.isBallisticJump = true;
    this.returningToFloor = false;
    this.pose = 'jump';
  }

  private executeDropHop(
    landingX: number,
    targetY: number,
    preplanned?: { vy: number; vx: number; flightTime: number }
  ): void {
    const plan =
      preplanned ??
      this.planBallisticJump(this.x, this.y, landingX, targetY, CAT_PHYSICS.DROP_HOP_VY);

    this.dropThroughPlatformId = this.perchedPlatform?.id ?? null;
    this.dropThroughMinY = this.y + 8;
    this.vy = plan.vy;
    this.vx = plan.vx;
    if (Math.abs(this.vx) > CAT_PHYSICS.FACING_DEADBAND_VX) {
      this.facing = this.vx > 0 ? 1 : -1;
    } else if (Math.abs(landingX - this.x) > 4) {
      this.facing = landingX > this.x ? 1 : -1;
    }
    this.perchedPlatform = null;
    this.isOnFloor = false;
    this.isBallisticJump = true;
    this.returningToFloor = false;
    this.pose = 'jump';
  }

  private hopOffPlatform(platformId: string, now: number): void {
    this.dropThroughPlatformId = platformId;
    this.dropThroughMinY = this.y + 8;
    this.perchedPlatform = null;
    if (this.committedTarget?.id === platformId) {
      this.committedTarget = null;
    }
    this.vy = CAT_PHYSICS.DROP_HOP_VY;
    this.vx = 0;
    this.isOnFloor = false;
    this.isBallisticJump = false;
    this.returningToFloor = true;
    this.state = 'sitting';
    this.stateEndAt = now + 3200;
    this.pose = 'jump';
  }

  private detachFromPerchedPlatform(returnToFloor: boolean): void {
    const oldId = this.perchedPlatform?.id ?? null;
    this.perchedPlatform = null;
    if (oldId && this.committedTarget?.id === oldId) {
      this.committedTarget = null;
    }
    this.isOnFloor = false;
    this.isBallisticJump = false;
    this.returningToFloor = returnToFloor;
    if (this.vy < 0) {
      this.vy = 0;
    }
    this.pose = 'fall';
  }

  private refreshTargetRect(target: CatPlatformTarget): boolean {
    if (!target.element) {
      return target.rect.width > 0 && target.rect.height > 0;
    }
    if (!target.element.isConnected) {
      return false;
    }
    const domRect = target.element.getBoundingClientRect();
    target.rect = {
      left: domRect.left,
      top: domRect.top,
      right: domRect.right,
      bottom: domRect.bottom,
      width: domRect.width,
      height: domRect.height
    };
    return target.rect.width > 0 && target.rect.height > 0;
  }

  private computePlatformMetrics(rect: CatRect): PlatformMetrics {
    const isVisibleHorizontally =
      rect.right > 0 &&
      rect.left < this.viewportWidth &&
      rect.width >= 16 &&
      rect.height >= 8;

    const effectiveTop = Math.max(CAT_PHYSICS.NAVBAR_SAFE_TOP, rect.top);
    const rawPlatformY = effectiveTop - this.catHeight;

    const isClimbable =
      isVisibleHorizontally &&
      rect.bottom > CAT_PHYSICS.MIN_VISIBLE_BOTTOM &&
      rect.top <= this.groundY + this.catHeight;

    const platformY = this.clamp(rawPlatformY, CAT_PHYSICS.MIN_PLATFORM_Y, this.groundY);

    const inset = rect.width >= 48 ? 6 : 0;
    const deckLeft = rect.left + inset;
    const deckRight = rect.right - inset;

    const centerX = rect.left + rect.width / 2 - this.catWidth / 2;
    let landingX: number;
    if (rect.width >= this.catWidth + 24) {
      const clampedInsideCard = this.clamp(
        centerX,
        rect.left + 12,
        rect.right - this.catWidth - 12
      );
      landingX = this.clamp(clampedInsideCard, this.minX, this.maxX);
    } else {
      // Narrow targets (e.g. buttons, metric tiles, pipeline nodes) center cleanly over the target.
      landingX = this.clamp(centerX, this.minX, this.maxX);
    }

    return {
      platformY,
      deckLeft,
      deckRight,
      landingX,
      isClimbable,
      isVisibleHorizontally
    };
  }

  private catOverlapsLandingZone(catX: number, rect: CatRect): boolean {
    const catCenter = catX + this.catWidth / 2;
    if (
      catCenter >= rect.left - CAT_PHYSICS.CATCH_PAD_X &&
      catCenter <= rect.right + CAT_PHYSICS.CATCH_PAD_X
    ) {
      return true;
    }
    const footInset = this.catWidth >= 96 ? 16 : 12;
    const footLeft = catX + footInset;
    const footRight = catX + this.catWidth - footInset;
    return footRight >= rect.left - 4 && footLeft <= rect.right + 4;
  }

  private computeShadowDropPx(): number {
    if (this.perchedPlatform !== null || (this.isOnFloor && this.y >= this.groundY - 1)) {
      return 0;
    }
    if (
      this.committedTarget &&
      this.vy >= 0 &&
      !this.returningToFloor &&
      this.committedTarget.id !== this.dropThroughPlatformId
    ) {
      const metrics = this.computePlatformMetrics(this.committedTarget.rect);
      if (
        metrics.isClimbable &&
        this.y <= metrics.platformY + 4 &&
        this.catOverlapsLandingZone(this.x, this.committedTarget.rect)
      ) {
        return Math.max(0, metrics.platformY - this.y);
      }
    }
    return Math.max(0, this.groundY - this.y);
  }

  private emitLanding(targetId: string): void {
    if (!targetId || targetId === '__action__') {
      return;
    }
    this.seqCounter += 1;
    this.landingEvent.set({ targetId, seq: this.seqCounter });
  }

  private resetMotionToCalmSeat(): void {
    this.pendingTarget = null;
    this.committedTarget = null;
    this.perchedPlatform = null;
    this.wanderTargetX = null;
    this.pendingWanderTargetX = null;
    this.pendingJumpPlan = null;
    this.isAutonomousNap = false;
    this.dropThroughPlatformId = null;
    this.isDragging = false;
    this.isBallisticJump = false;
    this.returningToFloor = false;
    this.vx = 0;
    this.vy = 0;
    this.isOnFloor = true;
    this.landingSquashRemaining = 0;
    this.squashScaleY = 1;
    this.x = this.clamp(this.x, this.minX, this.maxX);
    this.y = this.groundY;
    this.state = this.isPaused() ? 'sleeping' : 'sitting';
    this.pose = this.isPaused() ? 'sleep' : 'sit';
  }

  private triggerTumbleInternal(now: number): void {
    this.pendingJumpPlan = null;
    this.pendingWanderTargetX = null;
    this.isAutonomousNap = false;
    this.state = 'tumbling';
    this.stateEndAt = now + CAT_PHYSICS.TUMBLE_DURATION_MS;
    this.lastTumbleAt = now;
    this.pose = 'tumble';
    this.emitPetEmote('tumble');
  }

  private emitPetEmote(kind: CatPetEmoteKind): void {
    this.seqCounter += 1;
    this.petEmote.set({ kind, seq: this.seqCounter });
  }

  private pickWanderTargetX(): number {
    const span = this.maxX - this.minX;
    for (let i = 0; i < 4; i++) {
      const candidate = this.minX + Math.random() * span;
      if (Math.abs(candidate - this.x) >= 60) {
        return candidate;
      }
    }
    return this.x < (this.minX + this.maxX) / 2 ? this.maxX - 24 : this.minX + 24;
  }

  private isHtmlElement(target: HTMLElement | CatRect): target is HTMLElement {
    return typeof (target as HTMLElement).getBoundingClientRect === 'function';
  }

  private cloneRect(rect: CatRect): CatRect {
    return {
      left: rect.left,
      top: rect.top,
      right: rect.right,
      bottom: rect.bottom,
      width: rect.width,
      height: rect.height
    };
  }

  private emptyRect(): CatRect {
    return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
  }

  private randomRange(min: number, max: number): number {
    return min + Math.random() * (max - min);
  }

  private clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
  }

  private now(): number {
    return typeof performance !== 'undefined' ? performance.now() : Date.now();
  }

  private emitAction(quip: string, rect: CatRect | undefined, jump: boolean): void {
    this.seqCounter += 1;
    this.actionEvent.set({
      quip,
      rect,
      jump,
      seq: this.seqCounter
    });
  }

  private detectReducedMotion(): boolean {
    if (!this.isBrowser || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
}
