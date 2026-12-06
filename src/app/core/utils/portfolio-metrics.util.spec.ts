import { TestBed } from '@angular/core/testing';
import { PortfolioI18nService } from '../i18n/portfolio-i18n.service';
import {
  calculateAge,
  calculateMonthsElapsed,
  calculateYearsSince,
  countUniqueTechnologies,
  formatPeriodWithDuration,
  getSeniorityLevel
} from './portfolio-metrics.util';

describe('portfolio-metrics.util', () => {
  describe('calculateAge', () => {
    it('returns 22 right before birthday on 2026-04-22', () => {
      expect(calculateAge('2003-04-23', new Date(2026, 3, 22))).toBe(22);
    });

    it('increments to 23 on birthday 2026-04-23 and stays 23 after', () => {
      expect(calculateAge('2003-04-23', new Date(2026, 3, 23))).toBe(23);
      expect(calculateAge('2003-04-23', new Date(2026, 11, 5))).toBe(23);
    });
  });

  describe('calculateMonthsElapsed', () => {
    it('computes inclusive months between start and end', () => {
      expect(calculateMonthsElapsed(2024, 10, 2026, 6)).toBe(21);
      expect(calculateMonthsElapsed(2026, 6, 2026, 11)).toBe(6);
      expect(calculateMonthsElapsed(2026, 5, 2026, 5)).toBe(1);
    });
  });

  describe('calculateYearsSince', () => {
    it('calculates full years elapsed since May 2023 before and after May', () => {
      expect(calculateYearsSince(2023, 5, new Date(2026, 3, 15))).toBe(2);
      expect(calculateYearsSince(2023, 5, new Date(2026, 4, 1))).toBe(3);
      expect(calculateYearsSince(2023, 5, new Date(2029, 4, 1))).toBe(6);
    });

    it('returns at least 1 when start date is recent or in the same year', () => {
      expect(calculateYearsSince(2023, 5, new Date(2023, 6, 1))).toBe(1);
    });
  });

  describe('getSeniorityLevel', () => {
    it('returns Mid below 6 years and Sr at 6+ years', () => {
      expect(getSeniorityLevel(5)).toBe('Mid');
      expect(getSeniorityLevel(6)).toBe('Sr');
    });
  });

  describe('formatPeriodWithDuration', () => {
    it('formats Serdimpre period in ES and EN', () => {
      expect(formatPeriodWithDuration(2024, 10, 2026, 6, 'es')).toBe(
        'Oct 2024 – Jun 2026 · 1 año 9 meses'
      );
      expect(formatPeriodWithDuration(2024, 10, 2026, 6, 'en')).toBe(
        'Oct 2024 – Jun 2026 · 1 yr 9 mos'
      );
    });

    it('formats TMD period in ES and EN', () => {
      expect(formatPeriodWithDuration(2026, 6, 2026, 11, 'es')).toBe(
        'Jun 2026 – Nov 2026 · 6 meses'
      );
      expect(formatPeriodWithDuration(2026, 6, 2026, 11, 'en')).toBe(
        'Jun 2026 – Nov 2026 · 6 mos'
      );
    });

    it('formats ongoing periods when endYear is null', () => {
      const ref = new Date(2026, 11, 5);
      expect(formatPeriodWithDuration(2024, 10, null, null, 'es', ref)).toBe(
        'Oct 2024 – Actualidad · 2 años 3 meses'
      );
      expect(formatPeriodWithDuration(2024, 10, null, null, 'en', ref)).toBe(
        'Oct 2024 – Present · 2 yrs 3 mos'
      );
    });
  });

  describe('countUniqueTechnologies', () => {
    it('counts distinct technology tags across pillars', () => {
      expect(
        countUniqueTechnologies([
          { tags: ['C#', '.NET 8+', 'Redis'] },
          { tags: ['Redis', 'PostgreSQL'] }
        ])
      ).toBe(4);
    });
  });
});

describe('PortfolioI18nService dynamic metrics', () => {
  let service: PortfolioI18nService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PortfolioI18nService);
  });

  it('exposes dynamic projects.length, age, years, seniority, totalTechCount, and currentYear', () => {
    service.setReferenceDate(new Date(2026, 11, 5));
    service.setLang('es');

    expect(service.projects().length).toBe(service.copy().projects.items.length);
    expect(service.age()).toBe(23);
    expect(service.years()).toBe(3);
    expect(service.seniority()).toBe('Mid');
    expect(service.currentYear()).toBe(2026);
    expect(service.totalTechCount()).toBe(countUniqueTechnologies(service.stackPillars()));

    const esCopy = service.copy();
    expect(esCopy.home.highlights.find((m) => m.id === 'years')?.value).toBe('3+');
    expect(esCopy.home.highlights.find((m) => m.id === 'years')?.label).toContain('Mid · Desde May 2023');
    expect(esCopy.home.highlights.find((m) => m.id === 'systems')?.value).toBe(
      String(service.projects().length)
    );
    expect(esCopy.stack.badge).toBe(`${service.totalTechCount()} tecnologías`);
    expect(esCopy.footer.note).toContain('© 2026 Nasri Zerbeh');
    expect(esCopy.education.profileMeta).toContain('23 años');
    expect(esCopy.experience.items[0].period).toBe('Oct 2024 – Jun 2026 · 1 año 9 meses');
    expect(esCopy.experience.items[1].period).toBe('Jun 2026 – Nov 2026 · 6 meses');
  });

  it('auto-upgrades seniority from Mid to Sr at 6+ years and updates EN copy', () => {
    service.setReferenceDate(new Date(2029, 4, 1));
    service.setLang('en');

    expect(service.years()).toBe(6);
    expect(service.seniority()).toBe('Sr');
    expect(service.age()).toBe(26);
    expect(service.currentYear()).toBe(2029);

    const enCopy = service.copy();
    expect(enCopy.home.seniorityBadge).toBe('Sr · .NET');
    expect(enCopy.home.highlights.find((m) => m.id === 'years')?.value).toBe('6+');
    expect(enCopy.home.highlights.find((m) => m.id === 'years')?.label).toContain('Sr · Since May 2023');
    expect(enCopy.stack.badge).toBe(`${service.totalTechCount()} technologies`);
    expect(enCopy.footer.note).toContain('© 2029 Nasri Zerbeh');
    expect(enCopy.education.profileMeta).toContain('26 y/o');
    expect(enCopy.experience.items[0].period).toBe('Oct 2024 – Jun 2026 · 1 yr 9 mos');
    expect(enCopy.experience.items[1].period).toBe('Jun 2026 – Nov 2026 · 6 mos');

    service.setLang('es');
  });
});
