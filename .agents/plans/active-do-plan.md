# Refactor Plan — BriefcaseAswager "Editorial Retro-Engineering"

## Goals
1. Replace the cramped 8-slide carousel (`BriefCaseComponent`) with a high-craft **Single-Page Editorial Flow (`/`)** while keeping `/projects` (and `/Dashboard` alias) as a dedicated filterable project catalog.
2. Preserve signature identity: obsidian `#080405` / crimson `#ff5f6d` / cyan `#52e8ff` / emerald `#6ee7b7` / amber `#ffd166` palette, `Pixelify Sans` + `Plus Jakarta Sans` + `JetBrains Mono`, and `CatMascotComponent` (never overlapping text, buttons, or cards).
3. Replace `Gojo-satoru.jfif` with a crisp retro-pixel SVG monogram avatar frame (`NZ`) ready for a real photo later.
4. Centralize tokens, easing curves (`--ease-out-expo`), mobile-native rules (`100svh`, `44x44px`, `touch-action: manipulation`, `@media (hover: hover) and (pointer: fine)`), and `prefers-reduced-motion` support in `src/styles.css` and `src/index.html`.
5. Remove unused obsolete dummy dashboard (`src/app/dashboard/`) and carousel clutter while keeping Cloudflare subpath config (`baseHref: "/portafolio-nasrizerbeh/"`).

## Architecture & Components
1. **Centralized Design System (`src/styles.css`, `src/index.html`):**
   - Unified tokens for palette, typography, spacing, radii, shadows, `--ease-out-expo`, `--dur-fast/med/slow`, canonical `.ui-btn`, `.ui-badge`, `.ui-card`, and `@media (prefers-reduced-motion: reduce)`.
2. **Bilingual Store & Clipboard Feedback (`src/app/core/`):**
   - `PortfolioI18nService` (`es` | `en` via Angular Signals): Hero, interactive `.NET 8+` pipeline nodes, Experience timeline (`Serdimpre C.A.`, `Two Millions Dreams`), 4 real CV projects (`LEsys`, `Snap360`, `NeoCharge & Novasplay`, `NeoCharge Games`), 4-pillar Stack Bento, Education/Languages, and verified 1-click contacts (Email, Phone/WhatsApp `+58 424 596 7276`, LinkedIn, GitHub, Telegram `@Aswager`, TecnoGames).
   - `CvModalService` for accessible print-ready CV modal.
3. **Interactive Editorial Components (`src/app/shared/` & `src/app/brief-case/`):**
   - `appReveal` (`RevealDirective`): GPU-only `IntersectionObserver` scroll reveal (`once: true`, `threshold: 0.12`) with instant fallback for SSR / `prefers-reduced-motion`.
   - `SiteNavbarComponent`: Sticky minimal navbar (`NZ // .NET`, smooth section links, collapsible mobile drawer `<= 768px`, `ES | EN`, `CV`, `/projects`).
   - `PipelineVisualizerComponent`: Interactive `.NET 8+` architecture pipeline (`Client -> Cloudflare -> .NET 8+ API -> Redis Cache (-60% ms) -> PostgreSQL / SignalR`) with GPU-animated data packets, clickable node telemetry, masked `DarkCity.gif` ambient backdrop inside the terminal frame only, and a dedicated top perch for `CatMascotComponent`.
   - `ProjectDetailModalComponent`: Non-invasive modal/drawer showing full project architecture highlights, stack, role, and live/repo links without leaving `/`.
   - `BriefCaseComponent`: Single-page editorial flow composing Hero, Experience Timeline, Featured 2x2 Projects Grid, 4-Pillar Stack Bento, Education/Languages & 1-Click Contact, and Footer companion dock.
4. **Docs & Verification:**
   - Update `docs/design-system.md`, `docs/design-system-showcase.html`, `docs/design-system.pdf` (headless Edge), and `README.md`.
   - Update/add unit specs and run `npx tsc --noEmit`, `npm run build`, and `npx ng test --watch=false --browsers=ChromeHeadless`.
