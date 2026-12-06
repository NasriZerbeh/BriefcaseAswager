import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CatMascotComponent } from './cat-mascot.component';
import { CatCompanionService } from '../../core/cat/cat-companion.service';

describe('CatMascotComponent', () => {
  let fixture: ComponentFixture<CatMascotComponent>;
  let component: CatMascotComponent;
  let catCompanion: CatCompanionService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CatMascotComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(CatMascotComponent);
    component = fixture.componentInstance;
    catCompanion = TestBed.inject(CatCompanionService);
    catCompanion.setPaused(false);
    catCompanion.setReducedMotion(false);
    fixture.detectChanges();
  });

  it('should render non-blocking layer & bubble with interactive sprite only and zero CSS transform transition', () => {
    component.onMascotKeydown(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    const layer = fixture.nativeElement.querySelector('.cat-layer') as HTMLElement | null;
    const mascot = fixture.nativeElement.querySelector('.mascot') as HTMLElement | null;
    const bubble = fixture.nativeElement.querySelector('.meow') as HTMLElement | null;
    const sprite = fixture.nativeElement.querySelector('.sprite[role="button"]') as HTMLElement | null;

    expect(layer).toBeTruthy();
    expect(mascot).toBeTruthy();
    expect(bubble).toBeTruthy();
    expect(sprite).toBeTruthy();
    expect(getComputedStyle(layer as HTMLElement).pointerEvents).toBe('none');
    expect(getComputedStyle(bubble as HTMLElement).pointerEvents).toBe('none');
    expect(getComputedStyle(sprite as HTMLElement).pointerEvents).toBe('auto');
    expect(getComputedStyle(mascot as HTMLElement).transitionProperty).toBe('none');
  });

  it('should trigger parabolic hop with distinct jump/fall poses and landing squash on pointer tap', () => {
    const sprite = fixture.nativeElement.querySelector('.sprite[role="button"]') as HTMLElement;
    const floor = catCompanion.groundY;
    catCompanion.setPositionForTest(400, floor, 0, 0);

    sprite.dispatchEvent(new PointerEvent('pointerdown', { clientX: 430, clientY: floor + 20, button: 0 }));
    window.dispatchEvent(new PointerEvent('pointerup', { clientX: 432, clientY: floor + 21, button: 0 }));
    fixture.detectChanges();

    expect(component.meowText.length).toBeGreaterThan(0);
    expect(catCompanion.physics.isDragging).toBeFalse();
    expect(catCompanion.physics.isOnFloor).toBeFalse();
    expect(catCompanion.physics.vy).toBeLessThan(-20);
    expect(component.pose).toBe('jump');

    let minY = floor;
    let sawFallPose = false;
    let sawSquash = false;
    let t = 1000;
    for (let i = 0; i < 90; i++) {
      t += 16;
      catCompanion.step(0.016, t);
      minY = Math.min(minY, catCompanion.physics.y);
      if (catCompanion.physics.vy > 20 && component.pose === 'fall') {
        sawFallPose = true;
      }
      if (catCompanion.physics.squashScaleY < 1) {
        sawSquash = true;
      }
    }

    const peakHeight = floor - minY;
    expect(peakHeight).toBeGreaterThanOrEqual(45);
    expect(peakHeight).toBeLessThanOrEqual(65);
    expect(sawFallPose).toBeTrue();
    expect(sawSquash).toBeTrue();
    expect(catCompanion.physics.y).toBe(floor);
    expect(catCompanion.physics.vy).toBe(0);
    expect(catCompanion.physics.isOnFloor).toBeTrue();
  });

  it('should enter drag mode instead of hopping when pointer moves past drag threshold', () => {
    const sprite = fixture.nativeElement.querySelector('.sprite[role="button"]') as HTMLElement;
    const floor = catCompanion.groundY;
    catCompanion.setPositionForTest(400, floor, 0, 0);

    sprite.dispatchEvent(new PointerEvent('pointerdown', { clientX: 430, clientY: floor + 20, button: 0 }));
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 460, clientY: floor - 40 }));
    expect(catCompanion.physics.isDragging).toBeTrue();

    window.dispatchEvent(new PointerEvent('pointerup', { clientX: 460, clientY: floor - 40 }));
    expect(catCompanion.physics.isDragging).toBeFalse();
    expect(catCompanion.physics.isOnFloor).toBeFalse();
    expect(catCompanion.physics.vy).toBe(0);
    expect(component.pose).toBe('fall');
  });

  it('should park in sleep pose on groundY when CatCompanionService is paused', () => {
    catCompanion.setPaused(true);
    fixture.detectChanges();

    const mascot = fixture.nativeElement.querySelector('.mascot') as HTMLElement;
    expect(component.pose).toBe('sleep');
    expect(mascot.getAttribute('data-pose')).toBe('sleep');
    expect(component.mascotX).toBeGreaterThanOrEqual(0);
    expect(component.mascotY).toBe(catCompanion.groundY);
  });

  it('should align speech bubble away from left/right edges on narrow viewports', () => {
    catCompanion.setViewport(360, 640);
    catCompanion.setPositionForTest(12, catCompanion.groundY);
    component.onMascotKeydown(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect(component.bubbleAlign).toBe('left');

    catCompanion.setPositionForTest(catCompanion.maxX, catCompanion.groundY);
    component.onMascotKeydown(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect(component.bubbleAlign).toBe('right');
  });

  it('should flip speech bubble below Nya-Bot when perched near top of viewport (y < 145px) and render dynamic shadow & sparkle', () => {
    catCompanion.setViewport(1280, 720);
    catCompanion.setPositionForTest(520, 96, 0, 0);
    component.onMascotKeydown(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    const bubble = fixture.nativeElement.querySelector('.meow') as HTMLElement | null;
    const shadow = fixture.nativeElement.querySelector('.cat-shadow') as HTMLElement | null;
    const sparkle = fixture.nativeElement.querySelector('.cat-sparkle') as HTMLElement | null;

    expect(component.bubbleAbove).toBeFalse();
    expect(bubble?.classList.contains('bubble-below')).toBeTrue();
    expect(shadow).toBeTruthy();
    expect(sparkle?.textContent?.trim()).toBe('♥');

    // When positioned lower on screen (y >= 145px), bubble returns above Nya-Bot
    catCompanion.setPositionForTest(520, catCompanion.groundY, 0, 0);
    component.onMascotKeydown(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect(component.bubbleAbove).toBeTrue();
    expect(fixture.nativeElement.querySelector('.meow')?.classList.contains('bubble-above')).toBeTrue();
  });

  it('should render pet poses (groom, stretch, tumble, sleep with Zzz) with non-blocking emotes', () => {
    catCompanion.setPositionForTest(420, catCompanion.groundY, 0, 0);
    component.meowText = '';

    catCompanion.triggerGroom(1000);
    TestBed.flushEffects();
    fixture.detectChanges();
    expect(component.pose).toBe('groom');
    expect(fixture.nativeElement.querySelector('.mascot')?.getAttribute('data-pose')).toBe('groom');
    const groomEmote = fixture.nativeElement.querySelector('.cat-emote') as HTMLElement | null;
    expect(groomEmote?.textContent?.trim()).toBeTruthy();
    expect(getComputedStyle(groomEmote as HTMLElement).pointerEvents).toBe('none');

    catCompanion.triggerStretch(2000);
    TestBed.flushEffects();
    fixture.detectChanges();
    expect(component.pose).toBe('stretch');

    catCompanion.triggerTumble(3000);
    TestBed.flushEffects();
    fixture.detectChanges();
    expect(component.pose).toBe('tumble');
    const tumbleEmote = fixture.nativeElement.querySelector('.cat-emote') as HTMLElement | null;
    expect(tumbleEmote?.textContent?.trim()).toBeTruthy();

    catCompanion.triggerSleep(4000);
    TestBed.flushEffects();
    fixture.detectChanges();
    expect(component.pose).toBe('sleep');
    const zzz = fixture.nativeElement.querySelector('.cat-zzz') as HTMLElement | null;
    expect(zzz).toBeTruthy();
    expect(getComputedStyle(zzz as HTMLElement).pointerEvents).toBe('none');
  });
});
