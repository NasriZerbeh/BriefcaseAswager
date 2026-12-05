# Sistema de Diseño — Portafolio `BriefcaseAswager` (Editorial Retro-Engineering)

Documento maestro de tokens visuales, tipografía, controles canónicos, movimiento y pantallas responsivas para el portafolio de **Nasri Zerbeh**.

## 1. Fuente Única de Verdad (`src/styles.css`)

Todos los colores, tipografías, espaciados, radios, sombras y curvas de animación están centralizados como CSS Custom Properties en `:root` dentro de `src/styles.css`.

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
| `--border-accent` | `rgba(82, 232, 255, 0.56)` | Estado activo / foco |
| `--text-primary` | `#f8fafc` | Títulos y texto principal |
| `--text-secondary` | `#dbe4ef` | Párrafos y descripciones |
| `--text-muted` | `#94a3b8` | Metadatos secundarios |
| `--accent-cyan` | `#52e8ff` | Acento principal / Pipeline activo |
| `--accent-crimson` | `#ff5f6d` | Acento secundario / .NET API & Hardware |
| `--accent-emerald` | `#6ee7b7` | Métricas de rendimiento (`-60% ms`) y disponibilidad |
| `--accent-amber` | `#ffd166` | Infraestructura Edge / SaaS propio |

### Tipografía

- **Display / Retro Pixel (`--font-display`):** `'Pixelify Sans', system-ui, sans-serif` — encabezados, marca (`NZ // .NET`), botones y `CatMascotComponent`.
- **Cuerpo Editorial (`--font-body`):** `'Plus Jakarta Sans', system-ui, sans-serif` — resúmenes, experiencia, tarjetas y CV imprimible.
- **Monospace Técnico (`--font-mono`):** `'JetBrains Mono', monospace` — eyebrows, nodos de pipeline, métricas, handles y stack tags.

### Movimiento, Accesibilidad y Mobile-Native

- **Curvas y duraciones:** `--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1)`, `--dur-fast: 140ms`, `--dur-med: 260ms`, `--dur-slow: 420ms` (solo propiedades GPU `transform` y `opacity`).
- **Scroll-Reveal (`appReveal`):** `IntersectionObserver` (`once: true`, `threshold: 0.12`) con fallback inmediato en SSR y `@media (prefers-reduced-motion: reduce)`.
- **Mobile-Native:** `viewport-fit=cover`, `100svh` en Hero, `100dvh` / `90dvh` en shell y modales, `touch-action: manipulation`, `-webkit-tap-highlight-color: transparent`, `overflow-x: clip`, objetivos táctiles `>= 44×44 px` y hover gating con `@media (hover: hover) and (pointer: fine)`.

## 2. Controles y Componentes Canónicos

- `SiteNavbarComponent`: Navbar sticky minimal (`NZ // .NET`, enlaces suaves a secciones, drawer móvil colapsable `<= 860px`, selector `ES | EN`, `/projects` y modal `CV`).
- `.ui-btn` (`ui-btn-primary`, `ui-btn-crimson`, `ui-btn-ghost`, `ui-btn-sm`): Botón canónico `>= 44px` con feedback `:active { transform: scale(0.97) }`.
- `.ui-badge` (`ui-badge-accent`, `ui-badge-emerald`, `ui-badge-crimson`, `ui-badge-amber`): Etiquetas monospace unificadas.
- `PipelineVisualizerComponent`: Visualizador interactivo `.NET 8+` (`Client -> Cloudflare -> .NET 8+ API -> Redis Cache -> PG / SignalR`) con `DarkCity.gif` enmascarado de baja opacidad exclusivamente dentro del terminal y `CatMascotComponent` acoplado en la percha superior.
- `ProjectDetailModalComponent` & `CvModalComponent`: Modales accesibles con cierre por `Escape`, backdrop y soporte `@media print`.

## 3. Pantallas y Comportamiento Responsive

1. **Flujo Editorial Principal (`/`):**
   - **Desktop (`1280px+`):** Hero en 2 columnas (avatar SVG pixel `NZ` + propuesta de valor + CTAs + Pipeline interactivo con mascota), Timeline de Experiencia (`Serdimpre C.A.` y `TMD`), Grilla 2×2 de Proyectos con modal de arquitectura en sitio, Bento de 4 pilares de Stack, Educación/Idiomas y Contacto en 1 clic con feedback de copiado.
   - **Mobile (`375px`):** Drawer colapsable, Hero apilado a 1 columna, botones full-width, pipeline en grilla 2 columnas, grillas colapsadas a 1 columna y modales tipo bottom-sheet con `safe-area-inset-bottom`.
2. **Catálogo Filtrable (`/projects` y `/Dashboard`):**
   - Filtros por categoría (`Todos`, `SaaS & Multi-Tenant`, `Desktop & Hardware`, `Tiempo Real & Web`), modal de arquitectura y dock dedicado para `CatMascotComponent`.
