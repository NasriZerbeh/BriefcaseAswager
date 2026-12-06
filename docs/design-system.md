# Sistema de Diseño — Portafolio `BriefcaseAswager` (Editorial Retro-Engineering)

Documento maestro de tokens visuales, tipografía, controles canónicos, movimiento, compañero interactivo (`Nya-Bot`) y pantallas responsivas para el portafolio de **Nasri Zerbeh**.

## 1. Fuente Única de Verdad (`src/styles.css` + `src/index.html`)

Todos los colores, tipografías, espaciados, radios, sombras, marcos pixelados y curvas de animación están centralizados como CSS Custom Properties en `:root` dentro de `src/styles.css`.

### Paleta de Colores

| Token | Valor | Uso |
| --- | --- | --- |
| `--bg-canvas` | `#080405` | Fondo base obsidiana |
| `--bg-canvas-mid` | `#130607` | Gradiente carmesí intermedio |
| `--bg-canvas-end` | `#1b0709` | Gradiente carmesí final |
| `--surface-card` | `rgba(14, 12, 19, 0.78)` | Superficie glass de tarjetas |
| `--surface-card-strong` | `rgba(12, 10, 16, 0.94)` | Terminal pipeline y modales |
| `--surface-glass` | `rgba(255, 255, 255, 0.05)` | Superficies sutiles y pills |
| `--border-subtle` | `rgba(255, 255, 255, 0.12)` | Bordes estándar |
| `--border-strong` | `rgba(255, 255, 255, 0.28)` | Controles interactivos |
| `--border-accent` | `rgba(82, 232, 255, 0.56)` | Estado activo / foco / `.cat-visited` |
| `--text-primary` | `#f8fafc` | Títulos y texto principal |
| `--text-secondary` | `#dbe4ef` | Párrafos y descripciones |
| `--text-muted` | `#94a3b8` | Metadatos secundarios |
| `--accent-cyan` | `#52e8ff` | Acento principal / Pipeline activo |
| `--accent-crimson` | `#ff5f6d` | Acento secundario / .NET API & Hardware |
| `--accent-emerald` | `#6ee7b7` | Métricas de rendimiento (`-60%`) y disponibilidad |
| `--accent-amber` | `#ffd166` | Infraestructura Edge / SaaS propio / estado dormido |

### Tipografía (Cero Fuentes del Sistema)

- **Carga explícita:** `Pixelify Sans` (400, 500, 600, 700) mediante `@fontsource/pixelify-sans` en `src/styles.css` y Google Fonts en `src/index.html`, junto a `Plus Jakarta Sans` y `JetBrains Mono`. Todos los controles (`button, input, textarea, select, a`) heredan `font-family` explícitamente.
- **Display / Retro Pixel (`--font-display`):** `'Pixelify Sans', system-ui, sans-serif` — encabezados (`h1–h4`), marca (`NZ // .NET`), enlaces del navbar, botones (`.ui-btn`, `.lang-btn`, `.filter-pill`), badges de estado/categoría/impacto (`.ui-badge`), section eyebrows, fechas de timeline, contadores métricos y globo de voz de `Nya-Bot`.
- **Cuerpo Editorial (`--font-body`):** `'Plus Jakarta Sans', system-ui, sans-serif` — párrafos multilínea, resúmenes, experiencia, descripciones y CV imprimible.
- **Monospace Técnico (`--font-mono`):** `'JetBrains Mono', monospace` — etiquetas de stack técnico (`.tag-cloud .ui-badge`, `.stack-row .ui-badge`, `.stack-tags .ui-badge`, `.telemetry-tags .ui-badge`), telemetría del pipeline, handles y metadatos de terminal.

### Movimiento, Personalidad Retro-Cyber y Mobile-Native

- **Curvas y duraciones:** `--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1)`, `--dur-fast: 140ms`, `--dur-med: 260ms`, `--dur-slow: 420ms` (solo propiedades GPU `transform` y `opacity`).
- **Scroll-Reveal & Contadores Dinámicos (`appReveal`, `appCountUp`, `portfolio-metrics.util.ts`):** `IntersectionObserver` (`once: true`) con conteo GPU para métricas dinámicas (`-60%`, `${years}+` desde May 2023 con auto-ascenso `Mid -> Sr` a 6+ años, `projects().length`, y año fijo de grado `2025`), más fallback instantáneo en SSR o `@media (prefers-reduced-motion: reduce)`.
- **Métricas & Fechas Vivas:** Edad exacta desde `2003-04-23`, duración localizada en timeline/CV (`formatPeriodWithDuration`), conteo único de tecnologías desde `stackPillars()`, conteo por categoría en `/projects`, estado activo (`En producción · Actualidad` / `Live · Present`) y copyright con año actual en el footer.
- **Escenas Pixeladas & Detalles Retro:** Bandas atmosféricas enmascaradas de baja opacidad (`public/scenes/DarkCity.gif` en Pipeline, `Tokyo.gif` en Experiencia, `Room.gif` en Proyectos) con scrim oscuro de alto contraste, esquinas pixeladas `.pixel-frame` en tarjetas destacadas, cursor parpadeante `.term-cursor` y overlay CRT `.crt-scanlines` (`opacity: 0.025`, `pointer-events: none`).
- **Mobile-Native:** `viewport-fit=cover`, `100svh` en Hero, `100dvh` / `90dvh` en shell y modales, `min-width: 0` en hijos flex/grid, `overflow-x: clip`, objetivos táctiles `>= 44×44 px` y hover gating con `@media (hover: hover) and (pointer: fine)`.

## 2. Compañero Global Interactivo (`CatCompanionService` + `CatMascotComponent` + `appCatTarget`)

- **Arquitectura Global:** `CatMascotComponent` se monta en `AppComponent` dentro de un layer fijo (`inset: 0`, `pointer-events: none` en wrapper, sombra `.cat-shadow`, destellos `.cat-sparkle`, partículas `.cat-zzz`, mini-emotes `.cat-emote` y globo `.meow`; `pointer-events: auto` únicamente en el sprite `.sprite`) movido por GPU con `transform: translate3d(x, y, 0)` y límites seguros dentro del viewport.
- **Poses & Comportamiento Orgánico de Mascota:** Sistema de poses (`sit | walk | jump | fall | sleep | groom | stretch | tumble | crouch` + `idle | lay | watch`) con:
  - `groom` (2 frames lamiéndose la patita + mini-emote `*se lame*` / `*lick lick*` periódicamente en reposo o sobre tarjeta),
  - `stretch` (estiramiento arqueado antes de pasear),
  - `sleep` / siesta autónoma con partículas flotantes `Zzz`,
  - `crouch` (`90ms` de anticipación con cola en movimiento antes de saltos altos >= 48px),
  - `tumble` (tropezón juguetón con giro GPU y mini-emote `¡ups!` / `oops!` al caer desde gran altura o girar rápido, recuperándose sin romper `groundY` ni plataformas),
  - micro-frames de orejas, parpadeo y cola en `sit` / `idle`.
- **Física & Alcance Balístico:** Motor 2D con gravedad, velocidad de salto hasta `MAX_LEAP_VX = 520`, cálculo cuadrático exacto de tiempo de vuelo `tFlight`, homing suave en descenso para no quedarse corto del borde, tolerancia de aterrizaje centrada para targets angostos (`width >= 40px`) con catch zone `[rect.left - 10, rect.right + 10]`, y soporte de plataformas cercanas al navbar (`rect.top < 72px` con `rect.bottom > 90px` clavado limpio).
- **Globo RPG & Feedback Visual:** Caja `.meow` de alto contraste (`rgba(9, 8, 15, 0.96)`, borde `2px solid var(--accent-cyan)`, `14px`, `max-width: min(265px, calc(100vw - 24px))`) con puntero pixelado y flip vertical automático (`bubble-below` cuando `y < 145px`). Incluye sombra dinámica `.cat-shadow` escalada con la altura de salto y destellos GPU (`✦` al aterrizar, `♥` al acariciar).
- **Cobertura `[appCatTarget]` & Plataformas Iluminadas:** Hero status/avatar card (con badge dinámico `Mid` / `Sr`), botones CTA (`Ver Proyectos`, `CV`, `Copiar Email`), 4 métricas (`-60%`, `${years}+`, `projects().length`, `2025`), barra/telemetría y 5 nodos del Pipeline, Experiencia (`Serdimpre`, `TMD`), Proyectos (`LEsys`, `Snap360`, `NeoCharge`, `TecnoGames` en `/` y `/projects` + filtros con conteos dinámicos), 4 pilares de Stack (con badge dinámico de tecnologías únicas), Educación e Idiomas (con metadato dinámico de edad), y las 6 tarjetas/botones de Contacto. Las superficies activas iluminan su borde superior con haz cyan/carmín/esmeralda/ámbar (`.cat-active`).

## 3. Controles Canónicos y Pantallas Responsive

- **Alineación Bilingüe (`ES | EN`) en 1 Línea:** Etiquetas EN concisas (`CV`, `View / Print CV`, `Architecture`, `Open catalog`, `WhatsApp`, `Visit`) y `.ui-btn` / `.filter-pill` con `white-space: nowrap` en desktop/tablet (fallback seguro en `<= 360px`) más grillas equilibradas (`.projects-grid` 1-col `<= 900px`, `.contacts-grid` 2-col `<= 1100px`) para evitar saltos de línea en inglés.
- `SiteNavbarComponent`: Navbar sticky minimal (`NZ // .NET`, enlaces suaves a secciones, drawer móvil colapsable `<= 980px`, selector `ES | EN`, toggle `🐾 Nya-Bot`, `/projects` y modal `CV`), probado desde `320px` hasta `1280px+`.
- `PipelineVisualizerComponent`: Visualizador `.NET 8+` (`Client -> Cloudflare -> .NET 8+ API -> Redis Cache -> PG / SignalR`) con nodos responsivos sin truncamiento en tablet (`1024px`) y móvil (`320px–375px`).
- `ProjectDetailModalComponent` & `CvModalComponent`: Modales accesibles con cierre por `Escape`, backdrop y soporte `@media print`.

### Cobertura de Viewports (`0` Overflow Horizontal)

1. **`320px / 360px / 375px` (Mobile):** Drawer móvil, toggle `🐾` compacto, métricas 2×2, pipeline apilado/2-col sin `ellipsis`, grillas a 1 columna y modales bottom-sheet.
2. **`768px / 1024px` (Tablet):** Navbar limpio sin compresión, pipeline en grilla 3-col espaciosa y grillas de contactos/proyectos equilibradas.
3. **`1280px+` (Desktop):** Hero split 2 columnas, métricas en 4 columnas, Timeline, Grilla 2×2 de Proyectos, Bento 2×2 de Stack y `Nya-Bot` libre por toda la pantalla.
