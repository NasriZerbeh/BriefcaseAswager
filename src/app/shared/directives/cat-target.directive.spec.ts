import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CatTargetDirective } from './cat-target.directive';
import { CatCompanionService } from '../../core/cat/cat-companion.service';

@Component({
  standalone: true,
  imports: [CatTargetDirective],
  template: `<button type="button" appCatTarget="test-card" catQuip="Redis HIT!">Target</button>`
})
class TestHostComponent {}

describe('CatTargetDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let service: CatCompanionService;
  let buttonEl: HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    service = TestBed.inject(CatCompanionService);
    fixture.detectChanges();
    buttonEl = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
  });

  it('should pass host HTMLElement to CatCompanionService without synchronous layout thrash on hover', () => {
    const visitSpy = spyOn(service, 'visitTarget').and.callThrough();
    const rectSpy = spyOn(buttonEl, 'getBoundingClientRect').and.callThrough();

    buttonEl.dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();

    expect(visitSpy).toHaveBeenCalledWith('test-card', buttonEl, 'Redis HIT!');
    expect(rectSpy).not.toHaveBeenCalled();
    expect(service.activeTargetId()).toBe('test-card');
    expect(service.targetCommand()?.quip).toBe('Redis HIT!');
    expect(buttonEl.classList.contains('cat-visited')).toBeTrue();
    expect(buttonEl.classList.contains('cat-active')).toBeTrue();

    buttonEl.dispatchEvent(new MouseEvent('mouseleave'));
    fixture.detectChanges();

    expect(service.activeTargetId()).toBeNull();
    expect(buttonEl.classList.contains('cat-visited')).toBeTrue();
    expect(buttonEl.classList.contains('cat-active')).toBeFalse();
  });
});
