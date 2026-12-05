# Nasri Zerbeh — Portfolio (`BriefcaseAswager`)

Portafolio web **Editorial Retro-Engineering** de **Nasri Elias Zerbeh**, Fullstack `.NET 8+/9+` Developer (Backend-focused), construido con **Angular 19**, **Signals** y estética pixel-editorial (`Pixelify Sans` + `Plus Jakarta Sans` + `JetBrains Mono` + `CatMascotComponent`).

- **URL de producción planificada:** `https://www.tecnocats.com/portafolio-nasrizerbeh/`
- **Idiomas:** Español (`ES`) e Inglés (`EN`) con selector en vivo basado en Angular Signals.
- **Rutas principales:**
  - `/` — Flujo editorial de una sola página:
    - **Hero** con avatar pixel SVG (`NZ`), disponibilidad (`Remoto · LATAM / España · Inglés B1`), CTAs (`Ver Proyectos`, `Ver / Imprimir CV`, `Copiar Email`) y **Pipeline interactivo `.NET 8+`** (`Client -> Cloudflare -> .NET 8+ API -> Redis Cache (-60% ms) -> PG / SignalR`) con `CatMascotComponent` acoplado en la percha superior.
    - **Experiencia:** Timeline compacto (`Serdimpre C.A.` Oct 2024 – Jun 2026, `Two Millions Dreams (TMD)` Jun 2026 – Nov 2026).
    - **Proyectos Destacados:** Grilla 2×2 (`LEsys`, `Snap360`, `NeoCharge & Novasplay`, `NeoCharge Games`) con modal de arquitectura en sitio (`ProjectDetailModalComponent`).
    - **Stack & Ingeniería:** Bento de 4 pilares (`Core & Backend`, `Datos, Caché & Background`, `Tiempo Real, Frontend & Seguridad`, `Cloud, VPS & Flujos IA`).
    - **Educación & Contacto en 1 Clic:** IUJO 2025, ES/EN B1, y tarjetas con copia en 1 clic + acción directa (Email, Teléfono/WhatsApp `+58 424 596 7276`, LinkedIn, GitHub, Telegram `@Aswager`, TecnoGames).
  - `/projects` (y alias `/Dashboard`) — Catálogo filtrable de proyectos con dock dedicado para `CatMascotComponent`.
  - Modal **CV** (`CvModalComponent`) — Vista previa imprimible (`Print / Save PDF`).

## Desarrollo local

```bash
npm install
npm start
```

> Nota: `npm start` sirve la aplicación en `http://localhost:4200/portafolio-nasrizerbeh/` debido al `baseHref` configurado en `angular.json`.

## Verificación y Build estático para producción

```bash
npx tsc --noEmit
npm run build
npx ng test --watch=false --browsers=ChromeHeadless
```

La compilación estática genera los artefactos listos para publicar en:
`dist/briefcase-aswager/browser/`

Verifica que `dist/briefcase-aswager/browser/index.html` contenga:
```html
<base href="/portafolio-nasrizerbeh/">
```

## Despliegue en subruta `www.tecnocats.com/portafolio-nasrizerbeh/`

Como la aplicación es una SPA estática bajo una subruta, cualquier ruta directa (por ejemplo `/portafolio-nasrizerbeh/projects`) debe hacer fallback a `index.html` dentro de esa subruta mediante Cloudflare Pages + Worker Route o Nginx detrás de Cloudflare.

## Documentación del Sistema de Diseño

- Especificación técnica: [`docs/design-system.md`](docs/design-system.md)
- Showcase interactivo (Mobile 375 px + Desktop 1280 px): [`docs/design-system-showcase.html`](docs/design-system-showcase.html)
- Versión exportada en PDF: [`docs/design-system.pdf`](docs/design-system.pdf)
