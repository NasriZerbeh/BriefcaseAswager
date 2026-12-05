import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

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
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  contractType: string;
  impactBadge: string;
  summary: string;
  highlights: string[];
  stack: string[];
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
  };
  home: {
    availabilityBadge: string;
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
    highlights: { value: string; label: string }[];
  };
  pipeline: {
    title: string;
    subtitle: string;
    clickHint: string;
    mascotHint: string;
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
    items: ProjectItem[];
  };
  stack: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: TechPillar[];
  };
  education: {
    eyebrow: string;
    title: string;
    cards: {
      icon: string;
      title: string;
      badge: string;
      lines: string[];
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

const TRANSLATIONS: Record<PortfolioLang, PortfolioCopy> = {
  es: {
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
      menuCloseLabel: 'Cerrar menú de navegación'
    },
    home: {
      availabilityBadge: 'Remoto · LATAM / España · Inglés B1',
      eyebrow: 'FULLSTACK .NET 8+/9+ · ENFOQUE BACKEND',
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
        { value: '-60% ms', label: 'Latencia API con Redis + Task.WhenAll' },
        { value: 'Multi-Tenant', label: 'SaaS fiscal, i18n y tiempo real' },
        { value: 'IUJO 2025', label: 'TSU en Informática · B1 Tech' }
      ]
    },
    pipeline: {
      title: 'Pipeline .NET 8+ en Producción',
      subtitle: 'Flujo real de baja latencia',
      clickHint: 'Haz clic en un nodo para inspeccionar métricas',
      mascotHint: 'Toca o arrastra a Nya-Bot',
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
          tags: ['Angular', 'Blazor / MudBlazor', 'C# Desktop']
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
          tags: ['Cloudflare', 'Docker', 'Hetzner / Contabo']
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
            'APIs REST modulares en .NET 8+/9+ con resolución por inquilino, localización (i18n), validación estricta y workers en segundo plano con Hangfire / IHostedService.',
          tags: ['ASP.NET Core', 'Multi-Tenant', 'Hangfire', 'IHostedService']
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
          tags: ['Redis', 'Task.WhenAll', '-60% API ms']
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
          tags: ['PostgreSQL', 'SQL Server', 'LINQ', 'SignalR']
        }
      ]
    },
    about: {
      paragraphs: [
        'Desarrollador Fullstack especializado en el ecosistema .NET 8+/9+ (C#, ASP.NET Core) con fuerte enfoque en backend, arquitectura Multi-Tenant y rendimiento de APIs.',
        'Construyo productos SaaS y software conectado a hardware de punta a punta: optimización PostgreSQL/SQL Server, caché distribuida con Redis, mensajería en tiempo real con SignalR/WebSockets, trabajos en segundo plano con Hangfire/IHostedService y frontends en Angular y Blazor/MudBlazor.'
      ]
    },
    experience: {
      eyebrow: '01 // Trayectoria',
      title: 'Experiencia Profesional',
      subtitle:
        'Impacto medible en sistemas SaaS multi-tenant de facturación fiscal y software de control de hardware en tiempo real.',
      items: [
        {
          role: 'Fullstack Developer',
          company: 'Serdimpre C.A.',
          period: 'Oct 2024 – Jun 2026',
          contractType: 'Tiempo Completo',
          impactBadge: '-60% Tiempo de Respuesta API',
          summary:
            'Desarrollo integral del sistema SaaS de facturación web fiscal LEsys sobre arquitectura Multi-Tenant con soporte i18n, UI en MudBlazor y alta concurrencia.',
          highlights: [
            'Reducción del 60% en tiempos de respuesta de API mediante caché distribuida con Redis y ejecución concurrente (Task.WhenAll).',
            'Optimización de consultas PostgreSQL y LINQ para flujos críticos de facturación fiscal.',
            'Eventos en tiempo real con SignalR/WebSockets y tareas en segundo plano con IHostedService y Hangfire.'
          ],
          stack: ['.NET 8+/9+', 'C#', 'Multi-Tenant', 'i18n', 'PostgreSQL', 'Redis', 'SignalR', 'Hangfire', 'MudBlazor']
        },
        {
          role: 'Fullstack Developer',
          company: 'Two Millions Dreams (TMD)',
          period: 'Jun 2026 – Nov 2026',
          contractType: 'Contrato MVP',
          impactBadge: 'Hardware Bidireccional',
          summary:
            'Desarrollo de la aplicación de escritorio Snap360 en .NET/C# para la coordinación e integración bidireccional en tiempo real con periféricos de hardware.',
          highlights: [
            'Comunicación bidireccional en tiempo real entre la aplicación de escritorio .NET/C# y dispositivos físicos.',
            'Diseño de flujos asíncronos de baja latencia para respuesta determinista en operación MVP.'
          ],
          stack: ['.NET', 'C#', 'Desktop App', 'Periféricos', 'Async / Baja Latencia']
        }
      ]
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
      items: [
        {
          id: 'lesys',
          title: 'LEsys — Sistema SaaS de Facturación Web',
          subtitle: 'Serdimpre C.A. · Oct 2024 – Jun 2026',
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
          stack: ['.NET 8+/9+', 'C#', 'ASP.NET Core', 'PostgreSQL', 'Redis', 'SignalR', 'Hangfire', 'MudBlazor'],
          primaryLinkUrl: 'https://github.com/NasriZerbeh',
          primaryLinkLabel: 'Perfil en GitHub',
          isLiveUrl: false
        },
        {
          id: 'snap360',
          title: 'Snap360 — Software de Control de Hardware',
          subtitle: 'Two Millions Dreams (TMD) · Jun 2026 – Nov 2026',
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
          isLiveUrl: false
        },
        {
          id: 'neocharge-novasplay',
          title: 'NeoCharge & Novasplay — SaaS de Recargas',
          subtitle: 'Proyecto Propio · Arquitectura SaaS',
          role: 'Arquitecto & Fullstack Developer · .NET 8+/9+ & Angular',
          category: 'saas',
          categoryLabel: 'SaaS Propio',
          accentTone: 'amber',
          context: 'Plataforma propia para gestión y automatización de recargas digitales multi-tenant.',
          description:
            'Sistema SaaS multi-tenant orientado a la gestión segura de recargas digitales, trazabilidad operativa, APIs robustas y panel web moderno.',
          architectureHighlights: [
            'Separación limpia de Domain, Application e Infrastructure en .NET 8+/9+.',
            'Flujos seguros de validación operativa y panel administrativo en Angular / TypeScript.',
            'Preparado para despliegue en contenedores Docker sobre VPS con Cloudflare.'
          ],
          stack: ['.NET 8+/9+', 'C#', 'ASP.NET Core', 'Multi-Tenant', 'PostgreSQL', 'Angular', 'Docker'],
          primaryLinkUrl: 'https://github.com/NasriZerbeh',
          primaryLinkLabel: 'Perfil en GitHub',
          isLiveUrl: false
        },
        {
          id: 'neocharge-games',
          title: 'NeoCharge Games — Juegos de Mesa Online',
          subtitle: 'Plataforma Web Interactiva · En Producción',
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
          isLiveUrl: true
        }
      ]
    },
    stack: {
      eyebrow: '03 // Capacidades Técnicas',
      title: 'Stack & Ingeniería',
      subtitle:
        'Cuatro pilares técnicos desde el núcleo de negocio en .NET hasta operación en contenedores VPS y flujos asistidos por IA.',
      items: [
        {
          id: 'core',
          title: 'Core & Backend',
          eyebrow: '01 · Arquitectura',
          icon: 'pi pi-server',
          tone: 'crimson',
          headline: 'C# · .NET 8+/9+ · ASP.NET Core · Multi-Tenant',
          detail:
            'Diseño de APIs REST limpias, aislamiento multi-tenant, internacionalización (i18n) y separación estricta de capas.',
          tags: ['C#', '.NET 8+/9+', 'ASP.NET Core', 'Multi-Tenant', 'Clean Architecture', 'i18n']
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
          tags: ['PostgreSQL', 'SQL Server', 'EF Core / LINQ', 'Redis', 'Task.WhenAll', 'Hangfire', 'IHostedService']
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
          tags: ['SignalR / WebSockets', 'Angular', 'TypeScript', 'Blazor / MudBlazor', 'Auth & RBAC']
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
          tags: ['Docker', 'Hetzner / Contabo', 'Cloudflare', 'Git / GitHub', 'AI Workflows']
        }
      ]
    },
    education: {
      eyebrow: '04 // Formación & Perfil',
      title: 'Educación e Idiomas',
      cards: [
        {
          icon: 'pi pi-graduation-cap',
          title: 'TSU en Informática',
          badge: 'Egresado 2025',
          lines: [
            'Instituto Universitario Jesús Obrero (IUJO)',
            'Base sólida en ingeniería de software, bases de datos y sistemas.'
          ]
        },
        {
          icon: 'pi pi-language',
          title: 'Idiomas',
          badge: 'ES Nativo · EN B1',
          lines: [
            'Español: Nativo — comunicación técnica y documentación.',
            'Inglés: B1 — lectura técnica fluida y colaboración asíncrona.'
          ]
        }
      ]
    },
    contacts: {
      eyebrow: '05 // Contacto en 1 Clic',
      title: 'Hablemos de tu próximo sistema',
      subtitle: 'Barquisimeto, Lara, Venezuela · Disponible para roles remotos en LATAM y España.',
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
          external: false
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
          external: true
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
          external: true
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
          external: true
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
          external: true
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
          external: true
        }
      ]
    },
    footer: {
      note: 'Nasri Elias Zerbeh · Fullstack .NET 8+/9+ Developer',
      location: 'Barquisimeto, Venezuela · Remoto'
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
  },
  en: {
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
      cvCta: 'Resume',
      backToPortfolio: 'Back to Portfolio',
      menuOpenLabel: 'Open navigation menu',
      menuCloseLabel: 'Close navigation menu'
    },
    home: {
      availabilityBadge: 'Remote · LATAM / Spain · English B1',
      eyebrow: 'FULLSTACK .NET 8+/9+ · BACKEND-FOCUSED',
      name: 'Nasri Zerbeh',
      role: 'Multi-Tenant Architecture, High-Throughput APIs & Real-Time Systems',
      tagline:
        'C#, ASP.NET Core, PostgreSQL/LINQ, Redis (-60% latency), SignalR, Hangfire, Blazor/MudBlazor & Angular. Production systems engineered from domain architecture to Docker VPS & Cloudflare.',
      primaryCta: 'View Projects',
      cvCta: 'View / Print Resume',
      copyEmailCta: 'Copy Email',
      copiedLabel: 'Copied!',
      avatarLabel: 'Retro pixel avatar frame for Nasri Zerbeh',
      avatarCaption: 'Barquisimeto · UTC-4',
      highlights: [
        { value: '-60% ms', label: 'API Latency via Redis + Task.WhenAll' },
        { value: 'Multi-Tenant', label: 'Fiscal SaaS, i18n & Real-Time' },
        { value: 'IUJO 2025', label: 'TSU Computer Science · B1 Tech' }
      ]
    },
    pipeline: {
      title: '.NET 8+ Production Pipeline',
      subtitle: 'Live low-latency architecture flow',
      clickHint: 'Click any node to inspect metrics',
      mascotHint: 'Click or drag Nya-Bot',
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
          tags: ['Angular', 'Blazor / MudBlazor', 'C# Desktop']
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
          tags: ['Cloudflare', 'Docker', 'Hetzner / Contabo']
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
            'Modular REST APIs in .NET 8+/9+ with tenant resolution, localization (i18n), strict validation, and resilient background workers using Hangfire / IHostedService.',
          tags: ['ASP.NET Core', 'Multi-Tenant', 'Hangfire', 'IHostedService']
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
          tags: ['Redis', 'Task.WhenAll', '-60% API ms']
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
          tags: ['PostgreSQL', 'SQL Server', 'LINQ', 'SignalR']
        }
      ]
    },
    about: {
      paragraphs: [
        'Fullstack Developer specialized in the .NET 8+/9+ ecosystem (C#, ASP.NET Core) with a strong backend focus, Multi-Tenant architecture, and API performance.',
        'I build end-to-end SaaS products and hardware-connected software: PostgreSQL/SQL Server optimization, Redis distributed caching, SignalR/WebSockets real-time messaging, Hangfire/IHostedService background jobs, and Angular or Blazor/MudBlazor frontends.'
      ]
    },
    experience: {
      eyebrow: '01 // Track Record',
      title: 'Work Experience',
      subtitle:
        'Measurable impact across multi-tenant fiscal invoicing SaaS and real-time hardware control desktop software.',
      items: [
        {
          role: 'Fullstack Developer',
          company: 'Serdimpre C.A.',
          period: 'Oct 2024 – Jun 2026',
          contractType: 'Full-Time',
          impactBadge: '-60% API Response Time',
          summary:
            'Built the LEsys fiscal web invoicing SaaS platform on a Multi-Tenant architecture with i18n support, MudBlazor UI, and high concurrency.',
          highlights: [
            'Reduced API response times by 60% via Redis distributed caching and concurrent execution (Task.WhenAll).',
            'Optimized PostgreSQL and LINQ queries for critical invoicing workflows.',
            'Implemented real-time SignalR/WebSockets events and background jobs with IHostedService and Hangfire.'
          ],
          stack: ['.NET 8+/9+', 'C#', 'Multi-Tenant', 'i18n', 'PostgreSQL', 'Redis', 'SignalR', 'Hangfire', 'MudBlazor']
        },
        {
          role: 'Fullstack Developer',
          company: 'Two Millions Dreams (TMD)',
          period: 'Jun 2026 – Nov 2026',
          contractType: 'Contract MVP',
          impactBadge: 'Bidirectional Hardware',
          summary:
            'Engineered Snap360 .NET/C# desktop software for bidirectional real-time communication and hardware peripheral control.',
          highlights: [
            'Implemented bidirectional real-time communication between the .NET/C# desktop app and physical hardware peripherals.',
            'Engineered low-latency asynchronous workflows for deterministic MVP operation.'
          ],
          stack: ['.NET', 'C#', 'Desktop App', 'Peripherals', 'Low-Latency Async']
        }
      ]
    },
    projects: {
      eyebrow: '02 // Production & Architecture',
      pageTitle: 'Featured Projects',
      pageSubtitle:
        'Click any project card to inspect its architecture, role, and engineering highlights in place, or open the filterable catalog.',
      inspectCta: 'View Architecture',
      allCatalogCta: 'Open full catalog',
      filterAll: 'All',
      filterSaas: 'SaaS & Multi-Tenant',
      filterHardware: 'Desktop & Hardware',
      filterRealtime: 'Real-Time & Web',
      highlightsTitle: 'Architecture & Impact',
      roleLabel: 'Role & Context',
      stackLabel: 'Tech Stack',
      closeBtn: 'Close',
      items: [
        {
          id: 'lesys',
          title: 'LEsys — Web Invoicing SaaS System',
          subtitle: 'Serdimpre C.A. · Oct 2024 – Jun 2026',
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
          stack: ['.NET 8+/9+', 'C#', 'ASP.NET Core', 'PostgreSQL', 'Redis', 'SignalR', 'Hangfire', 'MudBlazor'],
          primaryLinkUrl: 'https://github.com/NasriZerbeh',
          primaryLinkLabel: 'GitHub Profile',
          isLiveUrl: false
        },
        {
          id: 'snap360',
          title: 'Snap360 — Hardware Control Software',
          subtitle: 'Two Millions Dreams (TMD) · Jun 2026 – Nov 2026',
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
          isLiveUrl: false
        },
        {
          id: 'neocharge-novasplay',
          title: 'NeoCharge & Novasplay — Top-Up SaaS',
          subtitle: 'Own Product · SaaS Architecture',
          role: 'Architect & Fullstack Developer · .NET 8+/9+ & Angular',
          category: 'saas',
          categoryLabel: 'Own SaaS',
          accentTone: 'amber',
          context: 'Proprietary multi-tenant SaaS platform for digital recharge operations.',
          description:
            'Multi-tenant SaaS platform for digital top-up management, automated fulfillment workflows, secure APIs, and modern web administration.',
          architectureHighlights: [
            'Clean separation across Domain, Application, and Infrastructure in .NET 8+/9+.',
            'Operational validation flows paired with an Angular / TypeScript web console.',
            'Container-ready with Docker for VPS deployment behind Cloudflare.'
          ],
          stack: ['.NET 8+/9+', 'C#', 'ASP.NET Core', 'Multi-Tenant', 'PostgreSQL', 'Angular', 'Docker'],
          primaryLinkUrl: 'https://github.com/NasriZerbeh',
          primaryLinkLabel: 'GitHub Profile',
          isLiveUrl: false
        },
        {
          id: 'neocharge-games',
          title: 'NeoCharge Games — Online Board Games',
          subtitle: 'Interactive Web Platform · Live',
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
          isLiveUrl: true
        }
      ]
    },
    stack: {
      eyebrow: '03 // Engineering Capabilities',
      title: 'Tech Stack & Architecture',
      subtitle:
        'Four core engineering pillars from .NET backend architecture to Docker VPS operations and AI-assisted delivery.',
      items: [
        {
          id: 'core',
          title: 'Core & Backend',
          eyebrow: '01 · Architecture',
          icon: 'pi pi-server',
          tone: 'crimson',
          headline: 'C# · .NET 8+/9+ · ASP.NET Core · Multi-Tenant',
          detail:
            'Clean REST APIs, multi-tenant data isolation, localization (i18n), and strict layered boundaries.',
          tags: ['C#', '.NET 8+/9+', 'ASP.NET Core', 'Multi-Tenant', 'Clean Architecture', 'i18n']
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
          tags: ['PostgreSQL', 'SQL Server', 'EF Core / LINQ', 'Redis', 'Task.WhenAll', 'Hangfire', 'IHostedService']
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
          tags: ['SignalR / WebSockets', 'Angular', 'TypeScript', 'Blazor / MudBlazor', 'Auth & RBAC']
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
          tags: ['Docker', 'Hetzner / Contabo', 'Cloudflare', 'Git / GitHub', 'AI Workflows']
        }
      ]
    },
    education: {
      eyebrow: '04 // Education & Profile',
      title: 'Education & Languages',
      cards: [
        {
          icon: 'pi pi-graduation-cap',
          title: 'TSU in Computer Science',
          badge: 'Graduated 2025',
          lines: [
            'Instituto Universitario Jesús Obrero (IUJO)',
            'Solid foundation in software engineering, relational databases, and systems.'
          ]
        },
        {
          icon: 'pi pi-language',
          title: 'Languages',
          badge: 'ES Native · EN B1',
          lines: [
            'Spanish: Native — technical communication & documentation.',
            'English: B1 — fluent technical reading and async collaboration.'
          ]
        }
      ]
    },
    contacts: {
      eyebrow: '05 // 1-Click Contact',
      title: "Let's build reliable software",
      subtitle: 'Barquisimeto, Lara, Venezuela · Available for remote engineering roles across LATAM & Spain.',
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
          external: false
        },
        {
          id: 'whatsapp',
          label: 'Phone / WhatsApp',
          handle: '+58 424 596 7276',
          copyValue: '+58 424 596 7276',
          href: 'https://wa.me/584245967276',
          actionLabel: 'Open WhatsApp',
          icon: 'pi pi-whatsapp',
          tone: 'emerald',
          external: true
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
          external: true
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
          external: true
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
          external: true
        },
        {
          id: 'tecnogames',
          label: 'TecnoGames (Live)',
          handle: 'tecnocats.com/games',
          copyValue: 'https://www.tecnocats.com/games/',
          href: 'https://www.tecnocats.com/games/',
          actionLabel: 'Open site',
          icon: 'pi pi-globe',
          tone: 'amber',
          external: true
        }
      ]
    },
    footer: {
      note: 'Nasri Elias Zerbeh · Fullstack .NET 8+/9+ Developer',
      location: 'Barquisimeto, Venezuela · Remote'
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
  }
};

@Injectable({ providedIn: 'root' })
export class PortfolioI18nService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly storageKey = 'nasri_portfolio_lang';

  readonly lang = signal<PortfolioLang>(this.readInitialLang());
  readonly copy = computed<PortfolioCopy>(() => TRANSLATIONS[this.lang()]);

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
