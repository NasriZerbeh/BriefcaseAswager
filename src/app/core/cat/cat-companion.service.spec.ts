import { TestBed } from '@angular/core/testing';
import {
  CAT_PHYSICS,
  CatCompanionService,
  CatRect,
  moveToward
} from './cat-companion.service';

describe('CatCompanionService (Godot CharacterBody2D + One-Way Platformer)', () => {
  let service: CatCompanionService;

  const sampleRect: CatRect = {
    left: 100,
    top: 220,
    right: 420,
    bottom: 400,
    width: 320,
    height: 180
  };

  const createdElements: HTMLElement[] = [];

  function createMockElement(rectProvider: () => CatRect): HTMLElement {
    const el = document.createElement('div');
    document.body.appendChild(el);
    createdElements.push(el);
    spyOn(el, 'getBoundingClientRect').and.callFake(() => {
      const r = rectProvider();
      return {
        ...r,
        x: r.left,
        y: r.top,
        toJSON: () => r
      } as DOMRect;
    });
    return el;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CatCompanionService);
    service.setReducedMotion(false);
    service.setPaused(false);
    service.setViewport(1280, 720);
  });

  afterEach(() => {
    while (createdElements.length > 0) {
      createdElements.pop()?.remove();
    }
  });

  it('should start active on groundY with isOnFloor=true and no active target', () => {
    expect(service.isPaused()).toBeFalse();
    expect(service.activeTargetId()).toBeNull();
    expect(service.targetCommand()).toBeNull();
    expect(service.physics.y).toBe(service.groundY);
    expect(service.physics.isOnFloor).toBeTrue();
    expect(service.physics.isAirborne).toBeFalse();
    expect(service.physics.perchedTargetId).toBeNull();
  });

  it('should implement Godot moveToward cleanly without overshoot', () => {
    expect(moveToward(0, 100, 30)).toBe(30);
    expect(moveToward(85, 100, 30)).toBe(100);
    expect(moveToward(-40, 0, 50)).toBe(0);
  });

  it('should record visited targets and emit targetCommand when visiting', () => {
    service.visitTarget('proj-lesys', sampleRect, 'LEsys: SaaS fiscal + Redis!');

    expect(service.activeTargetId()).toBe('proj-lesys');
    expect(service.isVisited('proj-lesys')).toBeTrue();
    expect(service.targetCommand()?.id).toBe('proj-lesys');
    expect(service.targetCommand()?.quip).toBe('LEsys: SaaS fiscal + Redis!');

    service.leaveTarget('proj-lesys');
    expect(service.activeTargetId()).toBeNull();
    expect(service.isVisited('proj-lesys')).toBeTrue();
  });

  it('should toggle sleep/pause state and suppress target commands while paused', () => {
    service.togglePause();
    expect(service.isPaused()).toBeTrue();
    expect(service.actionEvent()?.quip).toBe('zzz...');
    expect(service.physics.state).toBe('sleeping');
    expect(service.physics.pose).toBe('sleep');

    service.visitTarget('exp-tmd', sampleRect, 'TMD!');
    expect(service.targetCommand()).toBeNull();

    service.togglePause();
    expect(service.isPaused()).toBeFalse();
    expect(service.actionEvent()?.quip).toBe('nya~!');
  });

  it('should emit actionEvent for notifyAction only when awake', () => {
    service.notifyAction('¡Email copiado!', sampleRect);
    expect(service.actionEvent()?.quip).toBe('¡Email copiado!');
    expect(service.actionEvent()?.jump).toBeTrue();
  });

  it('should clamp dt strictly to MAX_DT (0.033s) to prevent teleports on large time gaps', () => {
    service.setPositionForTest(200, service.groundY, 120, 0);
    const startX = service.physics.x;

    service.step(12, 1000);
    const movedAfterStep = Math.abs(service.physics.x - startX);
    expect(movedAfterStep).toBeLessThanOrEqual(120 * CAT_PHYSICS.MAX_DT + 0.01);

    service.setPositionForTest(200, service.groundY, 120, 0);
    service.resetFrameClock();
    service.tick(1000);
    const beforeJumpX = service.physics.x;
    service.tick(61000);
    expect(Math.abs(service.physics.x - beforeJumpX)).toBeLessThanOrEqual(
      120 * CAT_PHYSICS.MAX_DT + 0.01
    );
  });

  it('should reject rapid hover sweeps across 3 targets within 220ms hysteresis without thrashing vx or facing', () => {
    service.setPositionForTest(400, service.groundY, 0, 0);
    const initialFacing = service.physics.facing;

    // Hover target 1 on the left (calm idle starts 110ms timer), then sweep rapidly across targets 2 & 3 (<220ms each)
    service.visitTarget(
      'card-1',
      { left: 60, top: 280, right: 260, bottom: 420, width: 200, height: 140 },
      'Card 1',
      1000
    );
    service.step(0.016, 1050);
    expect(service.physics.vx).toBe(0);
    expect(service.physics.facing).toBe(initialFacing);

    service.leaveTarget('card-1', 1060);
    // Second target within sweep window uses HOVER_COMMIT_MS (220ms)
    service.visitTarget(
      'card-2',
      { left: 820, top: 280, right: 1020, bottom: 420, width: 200, height: 140 },
      'Card 2',
      1070
    );
    service.step(0.016, 1200); // 130ms < 220ms -> still locked calm
    expect(service.physics.vx).toBe(0);
    expect(service.physics.facing).toBe(initialFacing);

    service.leaveTarget('card-2', 1210);
    service.visitTarget(
      'card-3',
      { left: 120, top: 280, right: 320, bottom: 420, width: 200, height: 140 },
      'Card 3',
      1220
    );
    service.step(0.016, 1380); // 160ms < 220ms -> no trembling
    expect(service.physics.vx).toBe(0);
    expect(service.physics.facing).toBe(initialFacing);

    service.leaveTarget('card-3', 1390);
    service.step(0.016, 1600);
    expect(service.physics.x).toBe(400);
    expect(service.physics.vx).toBe(0);
    expect(service.physics.facing).toBe(initialFacing);
  });

  it('should perform ballistic jump and one-way landing ON TOP of a hovered component (y === rect.top - catHeight)', () => {
    const cardRect: CatRect = {
      left: 460,
      top: 320,
      right: 780,
      bottom: 520,
      width: 320,
      height: 200
    };
    const expectedPlatformY = cardRect.top - service.catHeight;

    // Position cat below the card on groundY
    service.setPositionForTest(540, service.groundY, 0, 0);
    service.visitTarget('card-climb', cardRect, 'Climb!', 1000);

    let t = 1000;
    let sawJumpThroughBelow = false;
    let sawFallPose = false;
    let sawSquash = false;

    for (let i = 0; i < 160; i++) {
      t += 16;
      service.step(0.016, t);
      if (service.physics.vy < -20) {
        expect(service.physics.pose).toBe('jump');
        if (service.physics.y < cardRect.bottom && service.physics.y > expectedPlatformY) {
          sawJumpThroughBelow = true;
        }
      }
      if (service.physics.vy > 20) {
        expect(service.physics.pose).toBe('fall');
        sawFallPose = true;
      }
      if (service.physics.squashScaleY < 1) {
        sawSquash = true;
      }
    }

    expect(sawJumpThroughBelow).toBeTrue();
    expect(sawFallPose).toBeTrue();
    expect(sawSquash).toBeTrue();
    expect(service.physics.isOnFloor).toBeTrue();
    expect(service.physics.perchedTargetId).toBe('card-climb');
    expect(service.physics.y).toBeCloseTo(expectedPlatformY, 1);
    expect(service.physics.vx).toBe(0);
    expect(service.physics.vy).toBe(0);
    expect(service.physics.pose).toBe('sit');
  });

  it('should enforce mid-air target lock and never abort jump or flip facing before landing', () => {
    const cardLeft: CatRect = {
      left: 160,
      top: 360,
      right: 420,
      bottom: 520,
      width: 260,
      height: 160
    };
    const cardRight: CatRect = {
      left: 880,
      top: 360,
      right: 1140,
      bottom: 520,
      width: 260,
      height: 160
    };

    service.setPositionForTest(250, service.groundY, 0, 0);
    service.visitTarget('left-card', cardLeft, 'Left!', 1000);

    // Step until cat is airborne climbing toward left-card
    let t = 1000;
    while (service.physics.isOnFloor && t < 2000) {
      t += 16;
      service.step(0.016, t);
    }
    expect(service.physics.isOnFloor).toBeFalse();
    const midAirFacing = service.physics.facing;
    const midAirVx = service.physics.vx;

    // Hover right-card for 300ms while cat is still in mid-air
    service.visitTarget('right-card', cardRight, 'Right!', t);
    for (let i = 0; i < 12; i++) {
      t += 16;
      service.step(0.016, t);
      if (!service.physics.isOnFloor) {
        expect(service.physics.facing).toBe(midAirFacing);
        expect(service.physics.vx).toBe(midAirVx);
      }
    }

    // Finish landing on left-card first, then let it transition cleanly to right-card
    for (let i = 0; i < 420; i++) {
      t += 16;
      service.step(0.016, t);
    }
    expect(service.physics.isOnFloor).toBeTrue();
    expect(service.physics.perchedTargetId).toBe('right-card');
    expect(service.physics.y).toBeCloseTo(cardRight.top - service.catHeight, 1);
  });

  it('should track live scroll inside [72px..viewportFloor], clamp slightly under navbar if bottom > 90px, and detach when scrolled out', () => {
    let liveRect: CatRect = {
      left: 440,
      top: 300,
      right: 760,
      bottom: 480,
      width: 320,
      height: 180
    };
    const el = createMockElement(() => liveRect);

    service.setPositionForTest(540, service.groundY, 0, 0);
    service.visitTarget('scroll-card', el, 'Scrollable!', 1000);

    let t = 1000;
    for (let i = 0; i < 160; i++) {
      t += 16;
      service.step(0.016, t);
    }
    expect(service.physics.perchedTargetId).toBe('scroll-card');
    expect(service.physics.y).toBeCloseTo(300 - service.catHeight, 1);

    // Smoothly scroll card up near top (top: 100 -> y = 28) -> cat rides along
    liveRect = { ...liveRect, top: 100, bottom: 280 };
    t += 16;
    service.step(0.016, t);
    expect(service.physics.perchedTargetId).toBe('scroll-card');
    expect(service.physics.y).toBeCloseTo(100 - service.catHeight, 1);

    // Slightly under navbar (top: 56 < 72, bottom: 240 > 90) -> clamps cleanly to MIN_PLATFORM_Y (8)
    liveRect = { ...liveRect, top: 56, bottom: 240 };
    t += 16;
    service.step(0.016, t);
    expect(service.physics.perchedTargetId).toBe('scroll-card');
    expect(service.physics.y).toBe(CAT_PHYSICS.MIN_PLATFORM_Y);

    // Scroll card out above navbar (bottom: 60 <= 90) -> must detach & fall to groundY!
    liveRect = { ...liveRect, top: -120, bottom: 60 };
    t += 16;
    service.step(0.016, t);
    expect(service.physics.perchedTargetId).toBeNull();
    expect(service.physics.isOnFloor).toBeFalse();

    for (let i = 0; i < 120; i++) {
      t += 16;
      service.step(0.016, t);
    }
    expect(service.physics.isOnFloor).toBeTrue();
    expect(service.physics.y).toBe(service.groundY);
    expect(service.physics.vy).toBe(0);
  });

  it('should reliably reach and land on narrow (width >= 40px) distant platforms near the top of viewport', () => {
    const narrowTopRect: CatRect = {
      left: 1120,
      top: 108,
      right: 1184,
      bottom: 164,
      width: 64,
      height: 56
    };

    // Start far away on the opposite side of a 1280px screen
    service.setPositionForTest(40, service.groundY, 0, 0);
    service.visitTarget('narrow-distant', narrowTopRect, 'Narrow & high!', 1000);

    let t = 1000;
    for (let i = 0; i < 360; i++) {
      t += 16;
      service.step(0.016, t);
    }

    expect(service.physics.isOnFloor).toBeTrue();
    expect(service.physics.perchedTargetId).toBe('narrow-distant');
    expect(service.physics.y).toBeCloseTo(narrowTopRect.top - service.catHeight, 1);
    expect(service.landingEvent()?.targetId).toBe('narrow-distant');
  });

  it('should hold sticky perch for ~3.5s after leaveTarget then hop smoothly back to groundY', () => {
    const cardRect: CatRect = {
      left: 440,
      top: 320,
      right: 760,
      bottom: 500,
      width: 320,
      height: 180
    };
    service.setPositionForTest(540, service.groundY, 0, 0);
    service.visitTarget('sticky-card', cardRect, 'Sticky!', 1000);

    let t = 1000;
    for (let i = 0; i < 160; i++) {
      t += 16;
      service.step(0.016, t);
    }
    expect(service.physics.perchedTargetId).toBe('sticky-card');

    // Leave hover -> stays perched during 900ms grace and up to ~3.5s
    const leftAt = t;
    service.leaveTarget('sticky-card', leftAt);
    for (let i = 0; i < 60; i++) {
      t += 16;
      service.step(0.016, t);
    }
    expect(service.physics.perchedTargetId).toBe('sticky-card');
    expect(service.physics.y).toBeCloseTo(cardRect.top - service.catHeight, 1);

    // Advance past PERCH_STAY_MS (3500ms) + fall duration -> returns cleanly to groundY
    while (t < leftAt + CAT_PHYSICS.PERCH_STAY_MS + 1800) {
      t += 16;
      service.step(0.016, t);
    }
    expect(service.physics.perchedTargetId).toBeNull();
    expect(service.physics.isOnFloor).toBeTrue();
    expect(service.physics.y).toBe(service.groundY);
  });

  it('should drop back to groundY after drag-and-drop release in mid-air', () => {
    const floor = service.groundY;
    service.beginDrag();
    service.moveDrag(350, 160);
    expect(service.physics.isDragging).toBeTrue();
    expect(service.physics.y).toBe(160);

    service.endDrag(1000);
    expect(service.physics.isDragging).toBeFalse();
    expect(service.physics.isOnFloor).toBeFalse();
    expect(service.physics.pose).toBe('fall');

    let t = 1000;
    for (let i = 0; i < 90; i++) {
      t += 16;
      service.step(0.016, t);
    }

    expect(service.physics.y).toBe(floor);
    expect(service.physics.vy).toBe(0);
    expect(service.physics.isOnFloor).toBeTrue();
  });

  it('should clamp x strictly within [minX, maxX] on 360px mobile viewport', () => {
    service.setViewport(360, 640);
    service.setPositionForTest(service.minX, service.groundY, -500, 0);
    service.step(0.033, 1000);
    expect(service.physics.x).toBe(service.minX);
    expect(service.physics.vx).toBeGreaterThanOrEqual(0);

    service.setPositionForTest(service.maxX, service.groundY, 500, 0);
    service.step(0.033, 1033);
    expect(service.physics.x).toBe(service.maxX);
    expect(service.physics.vx).toBeLessThanOrEqual(0);

    service.visitTarget(
      'offscreen',
      { left: 900, top: 260, right: 1200, bottom: 460, width: 300, height: 200 },
      'Offscreen',
      1100
    );
    let t = 1100;
    for (let i = 0; i < 180; i++) {
      t += 16;
      service.step(0.016, t);
      expect(service.physics.x).toBeGreaterThanOrEqual(service.minX);
      expect(service.physics.x).toBeLessThanOrEqual(service.maxX);
    }
  });

  it('should halt physics cleanly when paused or prefers-reduced-motion is enabled', () => {
    service.setPositionForTest(300, service.groundY - 80, 120, -100);
    service.setReducedMotion(true);

    expect(service.physics.y).toBe(service.groundY);
    expect(service.physics.vx).toBe(0);
    expect(service.physics.vy).toBe(0);
    expect(service.physics.pose).toBe('sit');

    service.hop(240, 1000);
    service.step(0.016, 1016);
    expect(service.physics.y).toBe(service.groundY);
    expect(service.physics.isOnFloor).toBeTrue();

    service.setReducedMotion(false);
    service.setPaused(true);
    service.step(0.016, 1032);
    expect(service.physics.state).toBe('sleeping');
    expect(service.physics.pose).toBe('sleep');
    expect(service.physics.vx).toBe(0);
  });

  it('should enter 90ms crouch anticipation before big upward leaps and launch cleanly', () => {
    const highCard: CatRect = {
      left: 460,
      top: 260,
      right: 780,
      bottom: 420,
      width: 320,
      height: 160
    };
    service.setPositionForTest(540, service.groundY, 0, 0);
    service.visitTarget('high-card', highCard, 'High!', 1000);

    let t = 1000;
    let sawCrouch = false;
    let sawJump = false;

    for (let i = 0; i < 160; i++) {
      t += 16;
      service.step(0.016, t);
      if (service.physics.pose === 'crouch') {
        sawCrouch = true;
        expect(service.physics.isOnFloor).toBeTrue();
      }
      if (service.physics.pose === 'jump') {
        sawJump = true;
      }
    }

    expect(sawCrouch).toBeTrue();
    expect(sawJump).toBeTrue();
    expect(service.physics.perchedTargetId).toBe('high-card');
  });

  it('should support groom, stretch-to-stroll, tumble recovery on groundY, and autonomous sleep nap', () => {
    const floor = service.groundY;
    service.setPositionForTest(420, floor, 0, 0);

    service.triggerGroom(1000);
    expect(service.physics.state).toBe('grooming');
    expect(service.physics.pose).toBe('groom');
    expect(service.petEmote()?.kind).toBe('groom');

    service.triggerStretch(2000, 620);
    expect(service.physics.state).toBe('stretching');
    expect(service.physics.pose).toBe('stretch');
    service.step(0.016, 2000 + CAT_PHYSICS.STRETCH_DURATION_MS + 16);
    expect(service.physics.state).toBe('strolling');

    service.setPositionForTest(420, floor, 180, 0);
    service.triggerTumble(4000);
    expect(service.physics.state).toBe('tumbling');
    expect(service.physics.pose).toBe('tumble');
    expect(service.physics.y).toBe(floor);
    expect(service.physics.isOnFloor).toBeTrue();
    expect(service.petEmote()?.kind).toBe('tumble');

    service.step(0.016, 4000 + CAT_PHYSICS.TUMBLE_DURATION_MS + 16);
    expect(service.physics.state).toBe('sitting');
    expect(service.physics.y).toBe(floor);
    expect(service.physics.isOnFloor).toBeTrue();

    service.triggerSleep(6000);
    expect(service.physics.state).toBe('sleeping');
    expect(service.physics.pose).toBe('sleep');
  });
});
