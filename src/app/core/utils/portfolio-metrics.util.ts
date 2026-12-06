export type SeniorityLevel = 'Mid' | 'Sr';

export type PortfolioMetricLang = 'es' | 'en';

export const PORTFOLIO_ANCHORS = {
  birthDateIso: '2003-04-23',
  experienceStartYear: 2023,
  experienceStartMonth: 5,
  graduationYear: 2025
} as const;

const MONTH_LABELS: Record<PortfolioMetricLang, readonly string[]> = {
  es: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
};

/**
 * Calculates exact age in completed years from an ISO calendar date (`YYYY-MM-DD`).
 */
export function calculateAge(birthDateIso: string, now: Date = new Date()): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDateIso.trim());
  if (!match) {
    throw new Error(`Invalid birth date format "${birthDateIso}". Expected YYYY-MM-DD.`);
  }

  const birthYear = Number(match[1]);
  const birthMonth = Number(match[2]);
  const birthDay = Number(match[3]);

  let age = now.getFullYear() - birthYear;
  const currentMonth = now.getMonth() + 1;
  const currentDay = now.getDate();

  if (currentMonth < birthMonth || (currentMonth === birthMonth && currentDay < birthDay)) {
    age -= 1;
  }

  return Math.max(0, age);
}

/**
 * Calculates the inclusive number of months between two year/month pairs.
 */
export function calculateMonthsElapsed(
  startYear: number,
  startMonth: number,
  endYear: number,
  endMonth: number
): number {
  const months = (endYear - startYear) * 12 + (endMonth - startMonth) + 1;
  return Math.max(0, months);
}

/**
 * Calculates full years elapsed since a start year/month anchor, returning at least 1.
 */
export function calculateYearsSince(
  startYear: number,
  startMonth: number,
  now: Date = new Date()
): number {
  let years = now.getFullYear() - startYear;
  const currentMonth = now.getMonth() + 1;

  if (currentMonth < startMonth) {
    years -= 1;
  }

  return Math.max(1, years);
}

/**
 * Derives seniority level from completed years of experience (`Sr` at 6+ years).
 */
export function getSeniorityLevel(years: number): SeniorityLevel {
  return years >= 6 ? 'Sr' : 'Mid';
}

/**
 * Formats a localized month/year range along with its computed human-readable duration.
 */
export function formatPeriodWithDuration(
  startYear: number,
  startMonth: number,
  endYear: number | null,
  endMonth: number | null,
  lang: PortfolioMetricLang,
  now: Date = new Date()
): string {
  const labels = MONTH_LABELS[lang];
  const startLabel = `${labels[clampMonth(startMonth) - 1]} ${startYear}`;

  const isOngoing = endYear === null;
  const resolvedEndYear = isOngoing ? now.getFullYear() : endYear;
  const resolvedEndMonth = clampMonth(isOngoing ? now.getMonth() + 1 : (endMonth ?? 12));

  const endLabel = isOngoing
    ? lang === 'es'
      ? 'Actualidad'
      : 'Present'
    : `${labels[resolvedEndMonth - 1]} ${resolvedEndYear}`;

  const totalMonths = Math.max(
    1,
    calculateMonthsElapsed(startYear, startMonth, resolvedEndYear, resolvedEndMonth)
  );
  const durationLabel = formatDurationFromMonths(totalMonths, lang);

  return `${startLabel} – ${endLabel} · ${durationLabel}`;
}

/**
 * Counts unique technologies across stack pillars without double-counting overlapping tags.
 */
export function countUniqueTechnologies(
  pillars: readonly { readonly tags: readonly string[] }[]
): number {
  const unique = new Set<string>();
  for (const pillar of pillars) {
    for (const tag of pillar.tags) {
      const normalized = tag.trim();
      if (normalized.length > 0) {
        unique.add(normalized);
      }
    }
  }
  return unique.size;
}

function clampMonth(month: number): number {
  return Math.min(12, Math.max(1, Math.trunc(month)));
}

function formatDurationFromMonths(totalMonths: number, lang: PortfolioMetricLang): string {
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts: string[] = [];

  if (years > 0) {
    parts.push(
      lang === 'es'
        ? `${years} ${years === 1 ? 'año' : 'años'}`
        : `${years} ${years === 1 ? 'yr' : 'yrs'}`
    );
  }

  if (months > 0 || parts.length === 0) {
    parts.push(
      lang === 'es'
        ? `${months} ${months === 1 ? 'mes' : 'meses'}`
        : `${months} ${months === 1 ? 'mo' : 'mos'}`
    );
  }

  return parts.join(' ');
}
