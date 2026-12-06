import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { SiteNavbarComponent } from './site-navbar.component';

describe('SiteNavbarComponent', () => {
  let component: SiteNavbarComponent;
  let fixture: ComponentFixture<SiteNavbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SiteNavbarComponent],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(SiteNavbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should toggle and close mobile drawer on escape', () => {
    expect(component.mobileMenuOpen()).toBeFalse();
    component.toggleMenu();
    expect(component.mobileMenuOpen()).toBeTrue();
    component.onEscape();
    expect(component.mobileMenuOpen()).toBeFalse();
  });

  it('should open CV modal from navbar action', () => {
    const openSpy = spyOn(component.cvModal, 'open');
    component.cvModal.open();
    expect(openSpy).toHaveBeenCalled();
  });

  it('should toggle Nya-Bot pause state from navbar cat button', () => {
    expect(component.catCompanion.isPaused()).toBeFalse();
    component.toggleCat();
    expect(component.catCompanion.isPaused()).toBeTrue();
    component.toggleCat();
    expect(component.catCompanion.isPaused()).toBeFalse();
  });
});
