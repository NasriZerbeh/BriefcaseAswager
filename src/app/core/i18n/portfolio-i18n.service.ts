import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  PORTFOLIO_ANCHORS,
  SeniorityLevel,
  calculateAge,
  calculateYearsSince,
  countUniqueTechnologies,
  formatPeriodWithDuration,
  getSeniorityLevel
} from '../utils/portfolio-metrics.util';

export type PortfolioLang = 'es' | 'en';

export interface PipelineNode {
  id: string;
  step: string;
  label: string;
  shortMetric: string;
  icon: string;
  tone: 'cyan' | 'amber' | 'crimson' | 'emerald';
  title: string;
  detail: string;
  tags: string[];
  catQuip: string;
}

export interface TechPillar {
  id: string;
  title: string;
  eyebrow: string;
  icon: string;
  tone: 'cyan' | 'emerald' | 'crimson' | 'amber';
  headline: string;
  detail: string;
  tags: string[];
  catQuip: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  contractType: string;
  impactBadge: string;
  summary: string;
  highlights: string[];
  stack: string[];
  catQuip: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  role: string;
  category: 'saas' | 'hardware' | 'realtime';
  categoryLabel: string;
  accentTone: 'cyan' | 'crimson' | 'emerald' | 'amber';
  context: string;
  description: string;
  architectureHighlights: string[];
  stack: string[];
  primaryLinkUrl: string;
  primaryLinkLabel: string;
  isLiveUrl: boolean;
  catQuip: string;
}

export interface HeroMetric {
  id: string;
  value: string;
  countPrefix: string;
  countStart: number;
  countTarget: number;
  countSuffix: string;
  label: string;
  catQuip: string;
}

export interface ContactLinkItem {
  id: string;
  label: string;
  handle: string;
  copyValue: string;
  href: string;
  actionLabel: string;
  icon: string;
  tone: 'amber' | 'emerald' | 'cyan' | 'crimson';
  external: boolean;
  catQuip: string;
  actionQuip: string;
}

export interface NavAnchorItem {
  id: string;
  label: string;
}

export interface PortfolioCopy {
  nav: {
    brand: string;
    anchors: NavAnchorItem[];
    projectsCta: string;
    cvCta: string;
    backToPortfolio: string;
    menuOpenLabel: string;
    menuCloseLabel: string;
    catLabel: string;
    catSleepAria: string;
    catWakeAria: string;
  };
  home: {
    availabilityBadge: string;
    seniorityBadge: string;
    eyebrow: string;
    name: string;
    role: string;
    tagline: string;
    primaryCta: string;
    cvCta: string;
    copyEmailCta: string;
    copiedLabel: string;
    avatarLabel: string;
    avatarCaption: string;
    highlights: HeroMetric[];
    catQuips: {
      statusCard: string;
      projectsButton: string;
      cvButton: string;
      copyEmailHover: string;
      copyEmailDone: string;
      copyContactHover: string;
      copyContactDone: string;
    };
  };
  pipeline: {
    title: string;
    subtitle: string;
    clickHint: string;
    mascotHint: string;
    terminalQuip: string;
    telemetryQuip: string;
    nodes: PipelineNode[];
  };
  about: {
    paragraphs: string[];
  };
  experience: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: ExperienceItem[];
  };
  projects: {
    eyebrow: string;
    pageTitle: string;
    pageSubtitle: string;
    inspectCta: string;
    allCatalogCta: string;
    filterAll: string;
    filterSaas: string;
    filterHardware: string;
    filterRealtime: string;
    highlightsTitle: string;
    roleLabel: string;
    stackLabel: string;
    closeBtn: string;
    heroQuip: string;
    filterQuips: {
      all: string;
      saas: string;
      hardware: string;
      realtime: string;
    };
    items: ProjectItem[];
  };
  stack: {
    eyebrow: string;
    badge: string;
    title: string;
    subtitle: string;
    items: TechPillar[];
  };
  education: {
    eyebrow: string;
    title: string;
    profileMeta: string;
    ageLabel: string;
    cvEducationSummary: string;
    cards: {
      id: string;
      icon: string;
      title: string;
      badge: string;
      lines: string[];
      catQuip: string;
    }[];
  };
  contacts: {
    eyebrow: string;
    title: string;
    subtitle: string;
    copyBtn: string;
    copiedToast: string;
    items: ContactLinkItem[];
  };
  footer: {
    note: string;
    location: string;
  };
  cvModal: {
    title: string;
    subtitle: string;
    printBtn: string;
    closeBtn: string;
    downloadNote: string;
    summaryTitle: string;
    experienceTitle: string;
    projectsTitle: string;
    educationTitle: string;
    skillsTitle: string;
    languagesTitle: string;
  };
}

function buildExperienceItems(lang: PortfolioLang, now: Date): ExperienceItem[] {
  const serdimprePeriod = formatPeriodWithDuration(2024, 10, 2026, 6, lang, now);
  const tmdPeriod = formatPeriodWithDuration(2026, 6, 2026, 11, lang, now);

  if (lang === 'es') {
    return [
      {
        id: 'serdimpre',
        role: 'Fullstack Developer',
        company: 'Serdimpre C.A.',
        period: serdimprePeriod,
        contractType: 'Tiempo Completo',
        impactBadge: '-60% Tiempo de Respuesta API',
        summary:
          'Desarrollo integral del sistema SaaS de facturación web fiscal LEsys sobre arquitectura Multi-Tenant con soporte i18n, UI en MudBlazor y alta concurrencia.',
        highlights: [
          'Reducción del 60% en tiempos de respuesta de API mediante caché distribuida con Redis y ejecución concurrente (Task.WhenAll).',
          'Optimización de consultas PostgreSQL y LINQ para flujos críticos de facturación fiscal.',
          'Eventos en tiempo real con SignalR/WebSockets y tareas en segundo plano con IHostedService y Hangfire.'
        ],
        stack: ['.NET 8+', 'C#', 'Multi-Tenant', 'i18n', 'PostgreSQL', 'Redis', 'SignalR', 'Hangfire', 'MudBlazor'],
        catQuip: 'Serdimpre: -60% ms con Redis!'
      },
      {
        id: 'tmd',
        role: 'Fullstack Developer',
        company: 'Two Millions Dreams (TMD)',
        period: tmdPeriod,
        contractType: 'Contrato MVP',
        impactBadge: 'Hardware Bidireccional',
        summary:
          'Desarrollo de la aplicación de escritorio Snap360 en .NET/C# para la coordinación e integración bidireccional en tiempo real con periféricos de hardware.',
        highlights: [
          'Comunicación bidireccional en tiempo real entre la aplicación de escritorio .NET/C# y dispositivos físicos.',
          'Diseño de flujos asíncronos de baja latencia para respuesta determinista en operación MVP.'
        ],
        stack: ['.NET', 'C#', 'Desktop App', 'Periféricos', 'Async / Baja Latencia'],
        catQuip: 'TMD: Hardware en tiempo real!'
      }
    ];
  }

  return [
    {
      id: 'serdimpre',
      role: 'Fullstack Developer',
      company: 'Serdimpre C.A.',
      period: serdimprePeriod,
      contractType: 'Full-Time',
      impactBadge: '-60% API Response Time',
      summary:
        'Built the LEsys fiscal web invoicing SaaS platform on a Multi-Tenant architecture with i18n support, MudBlazor UI, and high concurrency.',
      highlights: [
        'Reduced API response times by 60% via Redis distributed caching and concurrent execution (Task.WhenAll).',
        'Optimized PostgreSQL and LINQ queries for critical invoicing workflows.',
        'Implemented real-time SignalR/WebSockets events and background jobs with IHostedService and Hangfire.'
      ],
      stack: ['.NET 8+', 'C#', 'Multi-Tenant', 'i18n', 'PostgreSQL', 'Redis', 'SignalR', 'Hangfire', 'MudBlazor'],
      catQuip: 'Serdimpre: -60% ms via Redis!'
    },
    {
      id: 'tmd',
      role: 'Fullstack Developer',
      company: 'Two Millions Dreams (TMD)',
      period: tmdPeriod,
      contractType: 'Contract MVP',
      impactBadge: 'Bidirectional Hardware',
      summary:
        'Engineered Snap360 .NET/C# desktop software for bidirectional real-time communication and hardware peripheral control.',
      highlights: [
        'Implemented bidirectional real-time communication between the .NET/C# desktop app and physical hardware peripherals.',
        'Engineered low-latency asynchronous workflows for deterministic MVP operation.'
      ],
      stack: ['.NET', 'C#', 'Desktop App', 'Peripherals', 'Low-Latency Async'],
      catQuip: 'TMD: Real-time hardware I/O!'
    }
  ];
}

function buildProjectItems(lang: PortfolioLang, now: Date): ProjectItem[] {
  const serdimprePeriod = formatPeriodWithDuration(2024, 10, 2026, 6, lang, now);
  const tmdPeriod = formatPeriodWithDuration(2026, 6, 2026, 11, lang, now);

  if (lang === 'es') {
    return [
      {
        id: 'lesys',
        title: 'LEsys — Sistema SaaS de Facturación Web',
        subtitle: `Serdimpre C.A. · ${serdimprePeriod}`,
        role: 'Fullstack Developer · Arquitectura Backend, Multi-Tenant & MudBlazor',
        category: 'saas',
        categoryLabel: 'SaaS Multi-Tenant',
        accentTone: 'emerald',
        context: 'Plataforma empresarial de facturación web fiscal con internacionalización (i18n) y alta disponibilidad.',
        description:
          'Sistema SaaS multi-tenant diseñado para operación fiscal web, optimizado para cargas concurrentes, sincronización en tiempo real y procesamiento en segundo plano.',
        architectureHighlights: [
          'Arquitectura Multi-Tenant con aislamiento por cliente e internacionalización (i18n).',
          'Reducción de -60% en tiempos de respuesta de API con caché distribuida en Redis y Task.WhenAll.',
          'Optimización de consultas críticas sobre PostgreSQL / LINQ.',
          'Notificaciones en tiempo real con SignalR y tareas asíncronas con Hangfire / IHostedService sobre MudBlazor.'
        ],
        stack: ['.NET 8+', 'C#', 'ASP.NET Core', 'PostgreSQL', 'Redis', 'SignalR', 'Hangfire', 'MudBlazor'],
        primaryLinkUrl: 'https://github.com/NasriZerbeh',
        primaryLinkLabel: 'Perfil en GitHub',
        isLiveUrl: false,
        catQuip: 'LEsys: SaaS fiscal + Redis!'
      },
      {
        id: 'snap360',
        title: 'Snap360 — Software de Control de Hardware',
        subtitle: `Two Millions Dreams (TMD) · ${tmdPeriod}`,
        role: 'Fullstack Developer (Contrato MVP) · .NET/C# Desktop & I/O',
        category: 'hardware',
        categoryLabel: 'Desktop / Hardware',
        accentTone: 'crimson',
        context: 'Contrato MVP para software de escritorio en .NET/C# conectado a periféricos físicos.',
        description:
          'Aplicación de escritorio en .NET/C# encargada de coordinar periféricos de hardware mediante comunicación bidireccional en tiempo real y flujos asíncronos de baja latencia.',
        architectureHighlights: [
          'Comunicación bidireccional en tiempo real con periféricos de hardware.',
          'Flujos asíncronos de baja latencia en .NET/C# para respuesta determinista.',
          'Entrega orientada a MVP productivo bajo contrato con Two Millions Dreams (TMD).'
        ],
        stack: ['.NET', 'C#', 'Desktop App', 'Bidirectional I/O', 'Async Workflows'],
        primaryLinkUrl: 'https://github.com/NasriZerbeh',
        primaryLinkLabel: 'Perfil en GitHub',
        isLiveUrl: false,
        catQuip: 'Snap360: I/O baja latencia!'
      },
      {
        id: 'neocharge-novasplay',
        title: 'NeoCharge & Novasplay — SaaS de Recargas',
        subtitle: 'Proyecto Propio · En producción · Actualidad',
        role: 'Arquitecto & Fullstack Developer · .NET 8+ & Angular',
        category: 'saas',
        categoryLabel: 'SaaS Propio',
        accentTone: 'amber',
        context: 'Plataforma propia para gestión y automatización de recargas digitales multi-tenant.',
        description:
          'Sistema SaaS multi-tenant orientado a la gestión segura de recargas digitales, trazabilidad operativa, APIs robustas y panel web moderno.',
        architectureHighlights: [
          'Separación limpia de Domain, Application e Infrastructure en .NET 8+.',
          'Flujos seguros de validación operativa y panel administrativo en Angular / TypeScript.',
          'Preparado para despliegue en contenedores Docker sobre VPS con Cloudflare.'
        ],
        stack: ['.NET 8+', 'C#', 'ASP.NET Core', 'Multi-Tenant', 'PostgreSQL', 'Angular', 'Docker'],
        primaryLinkUrl: 'https://github.com/NasriZerbeh',
        primaryLinkLabel: 'Perfil en GitHub',
        isLiveUrl: false,
        catQuip: 'NeoCharge: Clean Architecture!'
      },
      {
        id: 'neocharge-games',
        title: 'NeoCharge Games — Juegos de Mesa Online',
        subtitle: 'Plataforma Web · En producción · Actualidad',
        role: 'Fullstack Developer · Tiempo Real & Despliegue Web',
        category: 'realtime',
        categoryLabel: 'En Producción',
        accentTone: 'cyan',
        context: 'Plataforma de juegos de mesa online publicada en la web.',
        description:
          'Aplicación web de juegos de mesa en línea con salas interactivas, estado sincronizado en tiempo real y experiencia responsive para escritorio y móvil.',
        architectureHighlights: [
          'Sincronización de partidas en tiempo real con WebSockets / SignalR.',
          'Interfaz web responsive servida bajo Cloudflare en tecnocats.com/games/.',
          'Arquitectura modular lista para múltiples modos de juego.'
        ],
        stack: ['ASP.NET Core', 'SignalR / WebSockets', 'Angular', 'TypeScript', 'Cloudflare'],
        primaryLinkUrl: 'https://www.tecnocats.com/games/',
        primaryLinkLabel: 'Abrir TecnoGames',
        isLiveUrl: true,
        catQuip: '¡Vamos a TecnoGames!'
      }
    ];
  }

  return [
    {
      id: 'lesys',
      title: 'LEsys — Web Invoicing SaaS System',
      subtitle: `Serdimpre C.A. · ${serdimprePeriod}`,
      role: 'Fullstack Developer · Backend Architecture, Multi-Tenant & MudBlazor',
      category: 'saas',
      categoryLabel: 'Multi-Tenant SaaS',
      accentTone: 'emerald',
      context: 'Enterprise fiscal web invoicing platform with i18n and high concurrency.',
      description:
        'Multi-tenant SaaS invoicing system engineered for concurrent workloads, real-time updates, and background job execution.',
      architectureHighlights: [
        'Multi-Tenant architecture with tenant data isolation and full i18n support.',
        'Achieved -60% API response time using Redis distributed cache and Task.WhenAll.',
        'Optimized PostgreSQL and LINQ queries across high-volume billing operations.',
        'Real-time updates via SignalR and background scheduling with Hangfire / IHostedService on MudBlazor.'
      ],
      stack: ['.NET 8+', 'C#', 'ASP.NET Core', 'PostgreSQL', 'Redis', 'SignalR', 'Hangfire', 'MudBlazor'],
      primaryLinkUrl: 'https://github.com/NasriZerbeh',
      primaryLinkLabel: 'GitHub Profile',
      isLiveUrl: false,
      catQuip: 'LEsys: Fiscal SaaS + Redis!'
    },
    {
      id: 'snap360',
      title: 'Snap360 — Hardware Control Software',
      subtitle: `Two Millions Dreams (TMD) · ${tmdPeriod}`,
      role: 'Fullstack Developer (Contract MVP) · .NET/C# Desktop & I/O',
      category: 'hardware',
      categoryLabel: 'Desktop / Hardware',
      accentTone: 'crimson',
      context: 'MVP contract for .NET/C# desktop software connected to physical peripherals.',
      description:
        '.NET/C# desktop application managing hardware peripherals with bidirectional real-time communication and low-latency asynchronous workflows.',
      architectureHighlights: [
        'Bidirectional real-time communication with physical hardware peripherals.',
        'Low-latency asynchronous workflows in .NET/C# for responsive execution.',
        'Delivered as a production-ready contract MVP for Two Millions Dreams (TMD).'
      ],
      stack: ['.NET', 'C#', 'Desktop App', 'Bidirectional I/O', 'Async Workflows'],
      primaryLinkUrl: 'https://github.com/NasriZerbeh',
      primaryLinkLabel: 'GitHub Profile',
      isLiveUrl: false,
      catQuip: 'Snap360: Low-latency I/O!'
    },
    {
      id: 'neocharge-novasplay',
      title: 'NeoCharge & Novasplay — Top-Up SaaS',
      subtitle: 'Own Product · Live · Present',
      role: 'Architect & Fullstack Developer · .NET 8+ & Angular',
      category: 'saas',
      categoryLabel: 'Own SaaS',
      accentTone: 'amber',
      context: 'Proprietary multi-tenant SaaS platform for digital recharge operations.',
      description:
        'Multi-tenant SaaS platform for digital top-up management, automated fulfillment workflows, secure APIs, and modern web administration.',
      architectureHighlights: [
        'Clean separation across Domain, Application, and Infrastructure in .NET 8+.',
        'Operational validation flows paired with an Angular / TypeScript web console.',
        'Container-ready with Docker for VPS deployment behind Cloudflare.'
      ],
      stack: ['.NET 8+', 'C#', 'ASP.NET Core', 'Multi-Tenant', 'PostgreSQL', 'Angular', 'Docker'],
      primaryLinkUrl: 'https://github.com/NasriZerbeh',
      primaryLinkLabel: 'GitHub Profile',
      isLiveUrl: false,
      catQuip: 'NeoCharge: Clean Architecture!'
    },
    {
      id: 'neocharge-games',
      title: 'NeoCharge Games — Online Board Games',
      subtitle: 'Web Platform · Live · Present',
      role: 'Fullstack Developer · Real-Time & Web Delivery',
      category: 'realtime',
      categoryLabel: 'Live in Production',
      accentTone: 'cyan',
      context: 'Online multiplayer board games platform live on the web.',
      description:
        'Interactive online board games platform with real-time room state synchronization and responsive gameplay across desktop and mobile.',
      architectureHighlights: [
        'Real-time game state synchronization over WebSockets / SignalR.',
        'Responsive web experience served behind Cloudflare at tecnocats.com/games/.',
        'Modular architecture supporting multiple tabletop game modes.'
      ],
      stack: ['ASP.NET Core', 'SignalR / WebSockets', 'Angular', 'TypeScript', 'Cloudflare'],
      primaryLinkUrl: 'https://www.tecnocats.com/games/',
      primaryLinkLabel: 'Open TecnoGames',
      isLiveUrl: true,
      catQuip: "Let's play TecnoGames!"
    }
  ];
}

function buildStackItems(lang: PortfolioLang): TechPillar[] {
  if (lang === 'es') {
    return [
      {
        id: 'core',
        title: 'Core & Backend',
        eyebrow: '01 · Arquitectura',
        icon: 'pi pi-server',
        tone: 'crimson',
        headline: 'C# · .NET 8+ · ASP.NET Core · Multi-Tenant',
        detail:
          'Diseño de APIs REST limpias, aislamiento multi-tenant, internacionalización (i18n) y separación estricta de capas.',
        tags: ['C#', '.NET 8+', 'ASP.NET Core', 'Multi-Tenant', 'Clean Architecture', 'i18n'],
        catQuip: 'Core .NET 8+ Multi-Tenant!'
      },
      {
        id: 'data',
        title: 'Datos, Caché & Background',
        eyebrow: '02 · Rendimiento',
        icon: 'pi pi-database',
        tone: 'emerald',
        headline: 'PostgreSQL · SQL Server · Redis · Hangfire',
        detail:
          'Tuning de consultas PostgreSQL/LINQ, caché distribuida en Redis + Task.WhenAll (-60% ms) y colas resilientes en segundo plano.',
        tags: ['PostgreSQL', 'SQL Server', 'EF Core / LINQ', 'Redis', 'Task.WhenAll', 'Hangfire', 'IHostedService'],
        catQuip: 'PostgreSQL + Redis + Hangfire!'
      },
      {
        id: 'frontend',
        title: 'Tiempo Real, Frontend & Seguridad',
        eyebrow: '03 · Interfaz & Hubs',
        icon: 'pi pi-desktop',
        tone: 'cyan',
        headline: 'SignalR · Angular · Blazor · MudBlazor',
        detail:
          'Comunicación bidireccional en vivo con SignalR/WebSockets, UI responsive en Angular o Blazor/MudBlazor y validación en fronteras.',
        tags: ['SignalR / WebSockets', 'Angular', 'TypeScript', 'Blazor / MudBlazor', 'Auth & RBAC'],
        catQuip: 'SignalR + Angular en vivo!'
      },
      {
        id: 'cloud',
        title: 'Cloud, VPS & Flujos IA',
        eyebrow: '04 · Operación',
        icon: 'pi pi-cloud',
        tone: 'amber',
        headline: 'Docker · Hetzner / Contabo · Cloudflare',
        detail:
          'Empaquetado con Docker, despliegue Linux en VPS con DNS/SSL en Cloudflare y flujo de ingeniería acelerado por agentes IA.',
        tags: ['Docker', 'Hetzner / Contabo', 'Cloudflare', 'Git / GitHub', 'AI Workflows'],
        catQuip: 'Docker + VPS + Cloudflare!'
      }
    ];
  }

  return [
    {
      id: 'core',
      title: 'Core & Backend',
      eyebrow: '01 · Architecture',
      icon: 'pi pi-server',
      tone: 'crimson',
      headline: 'C# · .NET 8+ · ASP.NET Core · Multi-Tenant',
      detail:
        'Clean REST APIs, multi-tenant data isolation, localization (i18n), and strict layered boundaries.',
      tags: ['C#', '.NET 8+', 'ASP.NET Core', 'Multi-Tenant', 'Clean Architecture', 'i18n'],
      catQuip: '.NET 8+ Multi-Tenant Core!'
    },
    {
      id: 'data',
      title: 'Data, Cache & Background',
      eyebrow: '02 · Performance',
      icon: 'pi pi-database',
      tone: 'emerald',
      headline: 'PostgreSQL · SQL Server · Redis · Hangfire',
      detail:
        'PostgreSQL/LINQ query tuning, Redis distributed caching + Task.WhenAll (-60% ms), and resilient background queues.',
      tags: ['PostgreSQL', 'SQL Server', 'EF Core / LINQ', 'Redis', 'Task.WhenAll', 'Hangfire', 'IHostedService'],
      catQuip: 'PostgreSQL + Redis + Hangfire!'
    },
    {
      id: 'frontend',
      title: 'Real-Time, Frontend & Security',
      eyebrow: '03 · UI & Hubs',
      icon: 'pi pi-desktop',
      tone: 'cyan',
      headline: 'SignalR · Angular · Blazor · MudBlazor',
      detail:
        'Live bidirectional communication via SignalR/WebSockets, responsive Angular or Blazor/MudBlazor UIs, and boundary security.',
      tags: ['SignalR / WebSockets', 'Angular', 'TypeScript', 'Blazor / MudBlazor', 'Auth & RBAC'],
      catQuip: 'SignalR + Angular Live!'
    },
    {
      id: 'cloud',
      title: 'Cloud, VPS & AI Workflows',
      eyebrow: '04 · Operations',
      icon: 'pi pi-cloud',
      tone: 'amber',
      headline: 'Docker · Hetzner / Contabo · Cloudflare',
      detail:
        'Docker containerization, Linux VPS deployments behind Cloudflare DNS/SSL, and AI-assisted engineering workflows.',
      tags: ['Docker', 'Hetzner / Contabo', 'Cloudflare', 'Git / GitHub', 'AI Workflows'],
      catQuip: 'Docker + VPS + Cloudflare!'
    }
  ];
}

export function buildPortfolioCopy(lang: PortfolioLang, now: Date = new Date()): PortfolioCopy {
  const age = calculateAge(PORTFOLIO_ANCHORS.birthDateIso, now);
  const years = calculateYearsSince(
    PORTFOLIO_ANCHORS.experienceStartYear,
    PORTFOLIO_ANCHORS.experienceStartMonth,
    now
  );
  const seniority = getSeniorityLevel(years);
  const currentYear = now.getFullYear();
  const graduationYear = PORTFOLIO_ANCHORS.graduationYear;

  const experienceItems = buildExperienceItems(lang, now);
  const projectItems = buildProjectItems(lang, now);
  const projectCount = projectItems.length;
  const stackItems = buildStackItems(lang);
  const totalTechCount = countUniqueTechnologies(stackItems);

  if (lang === 'es') {
    return {
      nav: {
        brand: 'NZ // .NET',
        anchors: [
          { id: 'inicio', label: 'Inicio' },
          { id: 'experiencia', label: 'Experiencia' },
          { id: 'proyectos', label: 'Proyectos' },
          { id: 'stack', label: 'Stack' },
          { id: 'contacto', label: 'Contacto' }
        ],
        projectsCta: 'Catálogo',
        cvCta: 'CV',
        backToPortfolio: 'Volver al Portafolio',
        menuOpenLabel: 'Abrir menú de navegación',
        menuCloseLabel: 'Cerrar menú de navegación',
        catLabel: 'Nya-Bot',
        catSleepAria: 'Pausar o dormir a Nya-Bot',
        catWakeAria: 'Despertar a Nya-Bot'
      },
      home: {
        availabilityBadge: 'Remoto · LATAM / España · Inglés B1',
        seniorityBadge: `${seniority} · .NET`,
        eyebrow: 'FULLSTACK .NET 8+ · ENFOQUE BACKEND',
        name: 'Nasri Zerbeh',
        role: 'Arquitectura Multi-Tenant, APIs de Alto Rendimiento y Tiempo Real',
        tagline:
          'C#, ASP.NET Core, PostgreSQL/LINQ, Redis (-60% latencia), SignalR, Hangfire, Blazor/MudBlazor y Angular. Sistemas productivos desde diseño de dominio hasta VPS con Docker y Cloudflare.',
        primaryCta: 'Ver Proyectos',
        cvCta: 'Ver / Imprimir CV',
        copyEmailCta: 'Copiar Email',
        copiedLabel: '¡Copiado!',
        avatarLabel: 'Avatar retro pixelado de Nasri Zerbeh',
        avatarCaption: 'Barquisimeto · UTC-4',
        highlights: [
          {
            id: 'latency',
            value: '-60%',
            countPrefix: '-',
            countStart: 0,
            countTarget: 60,
            countSuffix: '%',
            label: 'Latencia API con Redis + Task.WhenAll',
            catQuip: '¡-60% ms con Redis + Task.WhenAll!'
          },
          {
            id: 'years',
            value: `${years}+`,
            countPrefix: '',
            countStart: 0,
            countTarget: years,
            countSuffix: '+',
            label: `${seniority} · Desde May 2023 (código y prod)`,
            catQuip: `¡${years}+ años (${seniority}) desde May 2023!`
          },
          {
            id: 'systems',
            value: `${projectCount}`,
            countPrefix: '',
            countStart: 0,
            countTarget: projectCount,
            countSuffix: '',
            label: 'Sistemas SaaS, Hardware & Real-Time',
            catQuip: `¡${projectCount} sistemas SaaS, Hardware & Real-Time!`
          },
          {
            id: 'degree',
            value: `${graduationYear}`,
            countPrefix: '',
            countStart: 2010,
            countTarget: graduationYear,
            countSuffix: '',
            label: 'TSU Informática IUJO · Inglés B1',
            catQuip: `¡TSU Informática IUJO ${graduationYear} · Inglés B1!`
          }
        ],
        catQuips: {
          statusCard: `¡Nasri Zerbeh (${seniority}) · Backend .NET disponible!`,
          projectsButton: '¡Vamos a ver los proyectos!',
          cvButton: '¡CV listo para imprimir en PDF!',
          copyEmailHover: '¡Copia mi email en 1 clic!',
          copyEmailDone: '¡Email copiado!',
          copyContactHover: '¡Copiar contacto rápido!',
          copyContactDone: '¡Copiado al portapapeles!'
        }
      },
      pipeline: {
        title: 'Pipeline .NET 8+ en Producción',
        subtitle: 'Flujo real de baja latencia',
        clickHint: 'Haz clic en un nodo para inspeccionar métricas',
        mascotHint: 'Nya-Bot activo · pasa sobre nodos o tarjetas',
        terminalQuip: '¡Pipeline .NET 8+ vivo a 60fps!',
        telemetryQuip: '¡Telemetría del nodo en tiempo real!',
        nodes: [
          {
            id: 'client',
            step: '01',
            label: 'Client',
            shortMetric: 'Angular / MudBlazor',
            icon: 'pi pi-desktop',
            tone: 'cyan',
            title: 'Cliente Web & Desktop (.NET / Angular)',
            detail:
              'Interfaces responsivas en Angular 19 / TypeScript y Blazor / MudBlazor para SaaS multi-tenant, además de clientes desktop en C# conectados a hardware.',
            tags: ['Angular', 'Blazor / MudBlazor', 'C# Desktop'],
            catQuip: 'Angular + MudBlazor al frente!'
          },
          {
            id: 'edge',
            step: '02',
            label: 'Cloudflare',
            shortMetric: 'SSL · Edge · VPS',
            icon: 'pi pi-shield',
            tone: 'amber',
            title: 'Edge, DNS & Contenedores VPS',
            detail:
              'Tráfico protegido con Cloudflare (DNS, SSL, caché de borde) enrutado hacia contenedores Docker en servidores Linux VPS (Hetzner / Contabo).',
            tags: ['Cloudflare', 'Docker', 'Hetzner / Contabo'],
            catQuip: 'SSL & Edge en Cloudflare!'
          },
          {
            id: 'api',
            step: '03',
            label: '.NET 8+ API',
            shortMetric: 'Multi-Tenant · i18n',
            icon: 'pi pi-server',
            tone: 'crimson',
            title: 'ASP.NET Core & Aislamiento Multi-Tenant',
            detail:
              'APIs REST modulares en .NET 8+ con resolución por inquilino, localización (i18n), validación estricta y workers en segundo plano con Hangfire / IHostedService.',
            tags: ['ASP.NET Core', 'Multi-Tenant', 'Hangfire', 'IHostedService'],
            catQuip: '.NET 8+ API Multi-Tenant!'
          },
          {
            id: 'redis',
            step: '04',
            label: 'Redis Cache',
            shortMetric: '-60% latencia',
            icon: 'pi pi-bolt',
            tone: 'emerald',
            title: 'Caché Distribuida & Concurrencia',
            detail:
              'Reducción comprobada del 60% en tiempos de respuesta combinando Redis Cache con ejecución paralela controlada mediante Task.WhenAll.',
            tags: ['Redis', 'Task.WhenAll', '-60% API ms'],
            catQuip: '-60% ms con Redis!'
          },
          {
            id: 'data',
            step: '05',
            label: 'PG / SignalR',
            shortMetric: 'LINQ + Real-Time',
            icon: 'pi pi-database',
            tone: 'cyan',
            title: 'PostgreSQL Tuning & Hubs en Tiempo Real',
            detail:
              'Optimización de consultas críticas en PostgreSQL / SQL Server con EF Core & LINQ, más sincronización bidireccional mediante SignalR y WebSockets.',
            tags: ['PostgreSQL', 'SQL Server', 'LINQ', 'SignalR'],
            catQuip: 'SignalR en tiempo real!'
          }
        ]
      },
      about: {
        paragraphs: [
          'Desarrollador Fullstack especializado en el ecosistema .NET 8+ (C#, ASP.NET Core) con fuerte enfoque en backend, arquitectura Multi-Tenant y rendimiento de APIs.',
          'Construyo sistemas desde mayo de 2023 combinando proyectos propios y experiencia formal en producción: optimización PostgreSQL/SQL Server, caché distribuida con Redis, mensajería en tiempo real con SignalR/WebSockets, trabajos en segundo plano con Hangfire/IHostedService y frontends en Angular y Blazor/MudBlazor.'
        ]
      },
      experience: {
        eyebrow: '01 // Trayectoria',
        title: 'Experiencia Profesional',
        subtitle:
          'Código y proyectos continuos desde mayo de 2023, junto a experiencia formal en sistemas SaaS multi-tenant de facturación fiscal y control de hardware en tiempo real.',
        items: experienceItems
      },
      projects: {
        eyebrow: '02 // Producción & Arquitectura',
        pageTitle: 'Proyectos Destacados',
        pageSubtitle:
          'Haz clic en cualquier tarjeta para inspeccionar su arquitectura, rol y decisiones técnicas sin salir de la página, o abre el catálogo filtrable.',
        inspectCta: 'Ver Arquitectura',
        allCatalogCta: 'Abrir catálogo completo',
        filterAll: 'Todos',
        filterSaas: 'SaaS & Multi-Tenant',
        filterHardware: 'Desktop & Hardware',
        filterRealtime: 'Tiempo Real & Web',
        highlightsTitle: 'Arquitectura e Impacto',
        roleLabel: 'Rol y Contexto',
        stackLabel: 'Stack Técnico',
        closeBtn: 'Cerrar',
        heroQuip: '¡Catálogo técnico filtrable!',
        filterQuips: {
          all: `¡Todos los ${projectCount} proyectos!`,
          saas: '¡Filtrando SaaS Multi-Tenant!',
          hardware: '¡Filtrando Desktop & Hardware!',
          realtime: '¡Filtrando Tiempo Real!'
        },
        items: projectItems
      },
      stack: {
        eyebrow: '03 // Capacidades Técnicas',
        badge: `${totalTechCount} tecnologías`,
        title: 'Stack & Ingeniería',
        subtitle: `Cuatro pilares técnicos (${totalTechCount} tecnologías) desde el núcleo de negocio en .NET hasta operación en contenedores VPS y flujos asistidos por IA.`,
        items: stackItems
      },
      education: {
        eyebrow: '04 // Formación & Perfil',
        title: 'Educación e Idiomas',
        profileMeta: `Barquisimeto, Venezuela · ${age} años`,
        ageLabel: `${age} años`,
        cvEducationSummary: `TSU en Informática — Instituto Universitario Jesús Obrero (IUJO), Egresado ${graduationYear}`,
        cards: [
          {
            id: 'iujo',
            icon: 'pi pi-graduation-cap',
            title: 'TSU en Informática',
            badge: `Egresado ${graduationYear}`,
            lines: [
              'Instituto Universitario Jesús Obrero (IUJO)',
              'Base sólida en ingeniería de software, bases de datos y sistemas.'
            ],
            catQuip: `¡Egresado IUJO ${graduationYear} · Bases sólidas!`
          },
          {
            id: 'languages',
            icon: 'pi pi-language',
            title: 'Idiomas',
            badge: 'ES Nativo · EN B1',
            lines: [
              'Español: Nativo — comunicación técnica y documentación.',
              'Inglés: B1 — lectura técnica fluida y colaboración asíncrona.'
            ],
            catQuip: '¡Español Nativo · Inglés técnico B1!'
          }
        ]
      },
      contacts: {
        eyebrow: '05 // Contacto en 1 Clic',
        title: 'Hablemos de tu próximo sistema',
        subtitle: `Barquisimeto, Venezuela · ${age} años · Disponible para roles remotos en LATAM y España.`,
        copyBtn: 'Copiar',
        copiedToast: '¡Copiado al portapapeles!',
        items: [
          {
            id: 'email',
            label: 'Email',
            handle: 'zerbehnasrielias@gmail.com',
            copyValue: 'zerbehnasrielias@gmail.com',
            href: 'mailto:zerbehnasrielias@gmail.com',
            actionLabel: 'Enviar correo',
            icon: 'pi pi-envelope',
            tone: 'amber',
            external: false,
            catQuip: '¡Escríbeme directo por Email!',
            actionQuip: '¡Abrir app de correo!'
          },
          {
            id: 'whatsapp',
            label: 'Teléfono / WhatsApp',
            handle: '+58 424 596 7276',
            copyValue: '+58 424 596 7276',
            href: 'https://wa.me/584245967276',
            actionLabel: 'Abrir WhatsApp',
            icon: 'pi pi-whatsapp',
            tone: 'emerald',
            external: true,
            catQuip: '¡WhatsApp directo en +58 424!',
            actionQuip: '¡Chatear por WhatsApp!'
          },
          {
            id: 'linkedin',
            label: 'LinkedIn',
            handle: 'linkedin.com/in/nasri-elias-zerbeh',
            copyValue: 'https://www.linkedin.com/in/nasri-elias-zerbeh/',
            href: 'https://www.linkedin.com/in/nasri-elias-zerbeh/',
            actionLabel: 'Ver perfil',
            icon: 'pi pi-linkedin',
            tone: 'cyan',
            external: true,
            catQuip: '¡Conectemos en LinkedIn!',
            actionQuip: '¡Abrir perfil de LinkedIn!'
          },
          {
            id: 'github',
            label: 'GitHub',
            handle: 'github.com/NasriZerbeh',
            copyValue: 'https://github.com/NasriZerbeh',
            href: 'https://github.com/NasriZerbeh',
            actionLabel: 'Ver repos',
            icon: 'pi pi-github',
            tone: 'crimson',
            external: true,
            catQuip: '¡Código C# & Angular en GitHub!',
            actionQuip: '¡Explorar repos en GitHub!'
          },
          {
            id: 'telegram',
            label: 'Telegram',
            handle: '@Aswager',
            copyValue: '@Aswager',
            href: 'https://t.me/Aswager',
            actionLabel: 'Escribir',
            icon: 'pi pi-telegram',
            tone: 'cyan',
            external: true,
            catQuip: '¡Ping rápido a @Aswager!',
            actionQuip: '¡Escribir por Telegram!'
          },
          {
            id: 'tecnogames',
            label: 'TecnoGames (Live)',
            handle: 'tecnocats.com/games',
            copyValue: 'https://www.tecnocats.com/games/',
            href: 'https://www.tecnocats.com/games/',
            actionLabel: 'Visitar',
            icon: 'pi pi-globe',
            tone: 'amber',
            external: true,
            catQuip: '¡Juegos online en TecnoGames!',
            actionQuip: '¡Abrir TecnoGames en vivo!'
          }
        ]
      },
      footer: {
        note: `© ${currentYear} Nasri Zerbeh · Fullstack .NET 8+ Developer`,
        location: `Barquisimeto, Venezuela · ${age} años · Remoto`
      },
      cvModal: {
        title: 'Currículum Vitae — Nasri Zerbeh',
        subtitle: 'Vista previa lista para imprimir o guardar como PDF',
        printBtn: 'Imprimir / Guardar PDF',
        closeBtn: 'Cerrar',
        downloadNote: 'Usa "Imprimir / Guardar PDF" para exportar una copia limpia al instante.',
        summaryTitle: 'Perfil Profesional',
        experienceTitle: 'Experiencia Laboral',
        projectsTitle: 'Proyectos Clave',
        educationTitle: 'Educación',
        skillsTitle: 'Competencias Técnicas',
        languagesTitle: 'Idiomas'
      }
    };
  }

  return {
    nav: {
      brand: 'NZ // .NET',
      anchors: [
        { id: 'inicio', label: 'Home' },
        { id: 'experiencia', label: 'Experience' },
        { id: 'proyectos', label: 'Projects' },
        { id: 'stack', label: 'Stack' },
        { id: 'contacto', label: 'Contact' }
      ],
      projectsCta: 'Catalog',
      cvCta: 'CV',
      backToPortfolio: 'Back to Portfolio',
      menuOpenLabel: 'Open navigation menu',
      menuCloseLabel: 'Close navigation menu',
      catLabel: 'Nya-Bot',
      catSleepAria: 'Pause or put Nya-Bot to sleep',
      catWakeAria: 'Wake up Nya-Bot'
    },
    home: {
      availabilityBadge: 'Remote · LATAM / Spain · English B1',
      seniorityBadge: `${seniority} · .NET`,
      eyebrow: 'FULLSTACK .NET 8+ · BACKEND-FOCUSED',
      name: 'Nasri Zerbeh',
      role: 'Multi-Tenant Architecture, High-Throughput APIs & Real-Time Systems',
      tagline:
        'C#, ASP.NET Core, PostgreSQL/LINQ, Redis (-60% latency), SignalR, Hangfire, Blazor/MudBlazor & Angular. Production systems engineered from domain architecture to Docker VPS & Cloudflare.',
      primaryCta: 'View Projects',
      cvCta: 'View / Print CV',
      copyEmailCta: 'Copy Email',
      copiedLabel: 'Copied!',
      avatarLabel: 'Retro pixel avatar frame for Nasri Zerbeh',
      avatarCaption: 'Barquisimeto · UTC-4',
      highlights: [
        {
          id: 'latency',
          value: '-60%',
          countPrefix: '-',
          countStart: 0,
          countTarget: 60,
          countSuffix: '%',
          label: 'API Latency via Redis + Task.WhenAll',
          catQuip: '-60% ms via Redis + Task.WhenAll!'
        },
        {
          id: 'years',
          value: `${years}+`,
          countPrefix: '',
          countStart: 0,
          countTarget: years,
          countSuffix: '+',
          label: `${seniority} · Since May 2023 (code & prod)`,
          catQuip: `${years}+ yrs (${seniority}) since May 2023!`
        },
        {
          id: 'systems',
          value: `${projectCount}`,
          countPrefix: '',
          countStart: 0,
          countTarget: projectCount,
          countSuffix: '',
          label: 'SaaS, Hardware & Real-Time Systems',
          catQuip: `${projectCount} SaaS, Hardware & Real-Time systems!`
        },
        {
          id: 'degree',
          value: `${graduationYear}`,
          countPrefix: '',
          countStart: 2010,
          countTarget: graduationYear,
          countSuffix: '',
          label: 'IUJO Computer Science · B1 Tech',
          catQuip: `IUJO CS Grad ${graduationYear} · English B1!`
        }
      ],
      catQuips: {
        statusCard: `Nasri Zerbeh (${seniority}) · .NET Backend ready!`,
        projectsButton: "Let's inspect the real projects!",
        cvButton: 'Print-ready PDF Resume!',
        copyEmailHover: 'Copy my email in 1 click!',
        copyEmailDone: 'Email copied!',
        copyContactHover: 'Quick 1-click copy!',
        copyContactDone: 'Copied to clipboard!'
      }
    },
    pipeline: {
      title: '.NET 8+ Production Pipeline',
      subtitle: 'Live low-latency architecture flow',
      clickHint: 'Click any node to inspect metrics',
      mascotHint: 'Nya-Bot active · hover nodes or cards',
      terminalQuip: 'Live .NET 8+ Pipeline at 60fps!',
      telemetryQuip: 'Live node telemetry & metrics!',
      nodes: [
        {
          id: 'client',
          step: '01',
          label: 'Client',
          shortMetric: 'Angular / MudBlazor',
          icon: 'pi pi-desktop',
          tone: 'cyan',
          title: 'Web & Desktop Clients (.NET / Angular)',
          detail:
            'Responsive web UIs in Angular 19 / TypeScript and Blazor / MudBlazor for multi-tenant SaaS, plus C# desktop clients integrated with physical hardware.',
          tags: ['Angular', 'Blazor / MudBlazor', 'C# Desktop'],
          catQuip: 'Angular + MudBlazor UI!'
        },
        {
          id: 'edge',
          step: '02',
          label: 'Cloudflare',
          shortMetric: 'SSL · Edge · VPS',
          icon: 'pi pi-shield',
          tone: 'amber',
          title: 'Edge Proxy, DNS & Docker VPS',
          detail:
            'Traffic secured via Cloudflare (DNS, SSL, edge caching) routed to Dockerized services running on Linux VPS hosts (Hetzner / Contabo).',
          tags: ['Cloudflare', 'Docker', 'Hetzner / Contabo'],
          catQuip: 'Cloudflare Edge & SSL!'
        },
        {
          id: 'api',
          step: '03',
          label: '.NET 8+ API',
          shortMetric: 'Multi-Tenant · i18n',
          icon: 'pi pi-server',
          tone: 'crimson',
          title: 'ASP.NET Core & Multi-Tenant Isolation',
          detail:
            'Modular REST APIs in .NET 8+ with tenant resolution, localization (i18n), strict validation, and resilient background workers using Hangfire / IHostedService.',
          tags: ['ASP.NET Core', 'Multi-Tenant', 'Hangfire', 'IHostedService'],
          catQuip: '.NET 8+ Multi-Tenant API!'
        },
        {
          id: 'redis',
          step: '04',
          label: 'Redis Cache',
          shortMetric: '-60% latency',
          icon: 'pi pi-bolt',
          tone: 'emerald',
          title: 'Distributed Cache & Concurrency',
          detail:
            'Measured 60% API response time reduction by combining Redis distributed caching with controlled parallel execution via Task.WhenAll.',
          tags: ['Redis', 'Task.WhenAll', '-60% API ms'],
          catQuip: '-60% ms via Redis!'
        },
        {
          id: 'data',
          step: '05',
          label: 'PG / SignalR',
          shortMetric: 'LINQ + Real-Time',
          icon: 'pi pi-database',
          tone: 'cyan',
          title: 'PostgreSQL Tuning & Real-Time Hubs',
          detail:
            'Critical query optimization in PostgreSQL / SQL Server with EF Core & LINQ, paired with bidirectional real-time updates via SignalR and WebSockets.',
          tags: ['PostgreSQL', 'SQL Server', 'LINQ', 'SignalR'],
          catQuip: 'Real-time SignalR hubs!'
        }
      ]
    },
    about: {
      paragraphs: [
        'Fullstack Developer specialized in the .NET 8+ ecosystem (C#, ASP.NET Core) with a strong backend focus, Multi-Tenant architecture, and API performance.',
        'Building software since May 2023 across proprietary products and formal production systems: PostgreSQL/SQL Server optimization, Redis distributed caching, SignalR/WebSockets real-time messaging, Hangfire/IHostedService background jobs, and Angular or Blazor/MudBlazor frontends.'
      ]
    },
    experience: {
      eyebrow: '01 // Track Record',
      title: 'Work Experience',
      subtitle:
        'Continuous coding and projects since May 2023 alongside formal production experience across multi-tenant fiscal invoicing SaaS and real-time hardware control desktop software.',
      items: experienceItems
    },
    projects: {
      eyebrow: '02 // Production & Architecture',
      pageTitle: 'Featured Projects',
      pageSubtitle:
        'Click any project card to inspect its architecture, role, and engineering highlights in place, or open the filterable catalog.',
      inspectCta: 'Architecture',
      allCatalogCta: 'Open catalog',
      filterAll: 'All',
      filterSaas: 'SaaS & Multi-Tenant',
      filterHardware: 'Desktop & Hardware',
      filterRealtime: 'Real-Time & Web',
      highlightsTitle: 'Architecture & Impact',
      roleLabel: 'Role & Context',
      stackLabel: 'Tech Stack',
      closeBtn: 'Close',
      heroQuip: 'Filterable engineering catalog!',
      filterQuips: {
        all: `Showing all ${projectCount} projects!`,
        saas: 'Filtering Multi-Tenant SaaS!',
        hardware: 'Filtering Desktop & Hardware!',
        realtime: 'Filtering Real-Time Web!'
      },
      items: projectItems
    },
    stack: {
      eyebrow: '03 // Engineering Capabilities',
      badge: `${totalTechCount} technologies`,
      title: 'Tech Stack & Architecture',
      subtitle: `Four core engineering pillars (${totalTechCount} technologies) from .NET backend architecture to Docker VPS operations and AI-assisted delivery.`,
      items: stackItems
    },
    education: {
      eyebrow: '04 // Education & Profile',
      title: 'Education & Languages',
      profileMeta: `Barquisimeto, Venezuela · ${age} y/o`,
      ageLabel: `${age} y/o`,
      cvEducationSummary: `TSU in Computer Science — Instituto Universitario Jesús Obrero (IUJO), Graduated ${graduationYear}`,
      cards: [
        {
          id: 'iujo',
          icon: 'pi pi-graduation-cap',
          title: 'TSU in Computer Science',
          badge: `Graduated ${graduationYear}`,
          lines: [
            'Instituto Universitario Jesús Obrero (IUJO)',
            'Solid foundation in software engineering, relational databases, and systems.'
          ],
          catQuip: `IUJO ${graduationYear} Grad · Strong CS core!`
        },
        {
          id: 'languages',
          icon: 'pi pi-language',
          title: 'Languages',
          badge: 'ES Native · EN B1',
          lines: [
            'Spanish: Native — technical communication & documentation.',
            'English: B1 — fluent technical reading and async collaboration.'
          ],
          catQuip: 'Native Spanish · Technical English B1!'
        }
      ]
    },
    contacts: {
      eyebrow: '05 // 1-Click Contact',
      title: "Let's build reliable software",
      subtitle: `Barquisimeto, Venezuela · ${age} y/o · Available for remote engineering roles across LATAM & Spain.`,
      copyBtn: 'Copy',
      copiedToast: 'Copied to clipboard!',
      items: [
        {
          id: 'email',
          label: 'Email',
          handle: 'zerbehnasrielias@gmail.com',
          copyValue: 'zerbehnasrielias@gmail.com',
          href: 'mailto:zerbehnasrielias@gmail.com',
          actionLabel: 'Send email',
          icon: 'pi pi-envelope',
          tone: 'amber',
          external: false,
          catQuip: 'Email me directly in 1 click!',
          actionQuip: 'Launch email client!'
        },
        {
          id: 'whatsapp',
          label: 'Phone / WhatsApp',
          handle: '+58 424 596 7276',
          copyValue: '+58 424 596 7276',
          href: 'https://wa.me/584245967276',
          actionLabel: 'WhatsApp',
          icon: 'pi pi-whatsapp',
          tone: 'emerald',
          external: true,
          catQuip: 'Direct WhatsApp chat!',
          actionQuip: 'Open WhatsApp chat!'
        },
        {
          id: 'linkedin',
          label: 'LinkedIn',
          handle: 'linkedin.com/in/nasri-elias-zerbeh',
          copyValue: 'https://www.linkedin.com/in/nasri-elias-zerbeh/',
          href: 'https://www.linkedin.com/in/nasri-elias-zerbeh/',
          actionLabel: 'View profile',
          icon: 'pi pi-linkedin',
          tone: 'cyan',
          external: true,
          catQuip: "Let's connect on LinkedIn!",
          actionQuip: 'Open LinkedIn profile!'
        },
        {
          id: 'github',
          label: 'GitHub',
          handle: 'github.com/NasriZerbeh',
          copyValue: 'https://github.com/NasriZerbeh',
          href: 'https://github.com/NasriZerbeh',
          actionLabel: 'View repos',
          icon: 'pi pi-github',
          tone: 'crimson',
          external: true,
          catQuip: 'C# & Angular repos on GitHub!',
          actionQuip: 'Browse GitHub repos!'
        },
        {
          id: 'telegram',
          label: 'Telegram',
          handle: '@Aswager',
          copyValue: '@Aswager',
          href: 'https://t.me/Aswager',
          actionLabel: 'Message',
          icon: 'pi pi-telegram',
          tone: 'cyan',
          external: true,
          catQuip: 'Quick Telegram ping @Aswager!',
          actionQuip: 'Message on Telegram!'
        },
        {
          id: 'tecnogames',
          label: 'TecnoGames (Live)',
          handle: 'tecnocats.com/games',
          copyValue: 'https://www.tecnocats.com/games/',
          href: 'https://www.tecnocats.com/games/',
          actionLabel: 'Visit',
          icon: 'pi pi-globe',
          tone: 'amber',
          external: true,
          catQuip: 'Play online at TecnoGames!',
          actionQuip: 'Launch live TecnoGames!'
        }
      ]
    },
    footer: {
      note: `© ${currentYear} Nasri Zerbeh · Fullstack .NET 8+ Developer`,
      location: `Barquisimeto, Venezuela · ${age} y/o · Remote`
    },
    cvModal: {
      title: 'Resume — Nasri Zerbeh',
      subtitle: 'Print-ready preview to save as PDF',
      printBtn: 'Print / Save PDF',
      closeBtn: 'Close',
      downloadNote: 'Use "Print / Save PDF" to export a clean PDF copy immediately.',
      summaryTitle: 'Professional Summary',
      experienceTitle: 'Work Experience',
      projectsTitle: 'Key Projects',
      educationTitle: 'Education',
      skillsTitle: 'Technical Skills',
      languagesTitle: 'Languages'
    }
  };
}

@Injectable({ providedIn: 'root' })
export class PortfolioI18nService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly storageKey = 'nasri_portfolio_lang';
  private readonly referenceNow = signal<Date>(new Date());

  readonly lang = signal<PortfolioLang>(this.readInitialLang());
  readonly copy = computed<PortfolioCopy>(() => buildPortfolioCopy(this.lang(), this.referenceNow()));
  readonly projects = computed<ProjectItem[]>(() => this.copy().projects.items);
  readonly stackPillars = computed<TechPillar[]>(() => this.copy().stack.items);
  readonly totalTechCount = computed<number>(() => countUniqueTechnologies(this.stackPillars()));
  readonly age = computed<number>(() =>
    calculateAge(PORTFOLIO_ANCHORS.birthDateIso, this.referenceNow())
  );
  readonly years = computed<number>(() =>
    calculateYearsSince(
      PORTFOLIO_ANCHORS.experienceStartYear,
      PORTFOLIO_ANCHORS.experienceStartMonth,
      this.referenceNow()
    )
  );
  readonly seniority = computed<SeniorityLevel>(() => getSeniorityLevel(this.years()));
  readonly currentYear = computed<number>(() => this.referenceNow().getFullYear());

  setLang(next: PortfolioLang): void {
    this.lang.set(next);
    if (isPlatformBrowser(this.platformId)) {
      try {
        window.localStorage.setItem(this.storageKey, next);
        document.documentElement.lang = next;
      } catch {
        // Storage may be unavailable in restricted contexts.
      }
    }
  }

  toggleLang(): void {
    this.setLang(this.lang() === 'es' ? 'en' : 'es');
  }

  /**
   * Allows tests to inject a deterministic reference date without mutating global clocks.
   */
  setReferenceDate(date: Date): void {
    this.referenceNow.set(date);
  }

  private readInitialLang(): PortfolioLang {
    if (!isPlatformBrowser(this.platformId)) {
      return 'es';
    }
    try {
      const saved = window.localStorage.getItem(this.storageKey);
      if (saved === 'es' || saved === 'en') {
        return saved;
      }
    } catch {
      // Ignore storage access failures.
    }
    return 'es';
  }
}
