import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { BriefCaseComponent } from './brief-case.component';
import { routes } from '../../app.routes';
import { ClipboardFeedbackService } from '../../core/clipboard/clipboard-feedback.service';

describe('BriefCaseComponent', () => {
  let component: BriefCaseComponent;
  let fixture: ComponentFixture<BriefCaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BriefCaseComponent],
      providers: [provideRouter(routes)]
    }).compileComponents();

    fixture = TestBed.createComponent(BriefCaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the single-page editorial portfolio', () => {
    expect(component).toBeTruthy();
  });

  it('should render the hero profile photo with relative path and framing', () => {
    const img = fixture.nativeElement.querySelector('img.avatar-photo') as HTMLImageElement | null;
    expect(img).toBeTruthy();
    expect(img?.getAttribute('src')).toBe('images/nasri-profile.jpg');
    expect(img?.getAttribute('alt')).toBe('Nasri Elias Zerbeh');
  });

  it('should switch language between es and en', () => {
    component.i18n.setLang('es');
    expect(component.i18n.copy().experience.title).toBe('Experiencia Profesional');
    component.i18n.setLang('en');
    expect(component.i18n.copy().experience.title).toBe('Work Experience');
    component.i18n.setLang('es');
  });

  it('should render all 4 real projects and open/close project architecture modal', () => {
    const projects = component.i18n.copy().projects.items;
    expect(projects.length).toBe(4);

    component.openProject(projects[0]);
    expect(component.selectedProject()?.id).toBe('lesys');

    component.closeProject();
    expect(component.selectedProject()).toBeNull();
  });

  it('should trigger clipboard feedback when copying hero email or contact', async () => {
    const clipboardService = TestBed.inject(ClipboardFeedbackService);
    const spy = spyOn(clipboardService, 'copyText').and.resolveTo(true);

    component.copyHeroEmail();
    expect(spy).toHaveBeenCalledWith(
      'hero-email',
      'zerbehnasrielias@gmail.com',
      component.i18n.copy().contacts.copiedToast
    );

    component.copyContact('whatsapp', '+58 424 596 7276');
    expect(spy).toHaveBeenCalledWith(
      'whatsapp',
      '+58 424 596 7276',
      component.i18n.copy().contacts.copiedToast
    );
  });
});
