# Upgrade Plan — BriefcaseAswager Visual, Typography, Global Cat Companion & Responsive Polish

## Objectives
1. **Typography Consistency (`Pixelify Sans` + Clean Technical Body, Zero System Fonts):**
   - Load `Pixelify Sans` (400, 500, 600, 700), `Plus Jakarta Sans`, and `JetBrains Mono` in `src/index.html` and `@fontsource/pixelify-sans` weights in `src/styles.css`.
   - Inherit `font-family` explicitly on `button, input, textarea, select, a`.
   - Apply `--font-display` (`'Pixelify Sans'`) across `h1–h4`, navbar links, `.ui-btn`, `.ui-badge` (status/category/impact), section eyebrows, timeline dates, and stat counters; `--font-body` (`'Plus Jakarta Sans'`) for multi-line editorial copy; `--font-mono` (`'JetBrains Mono'`) for pipeline telemetry, code/stack tags, handles, and terminal labels.

2. **Free-Roaming Interactive Cat Companion (`CatCompanionService` + Global `CatMascotComponent` + `appCatTarget`):**
   - Create `src/app/core/cat/cat-companion.service.ts` with Angular Signals (`isPaused`, `isReducedMotion`, `activeTargetId`, `visitedIds`, `targetCommand`, `actionPulse`).
   - Mount `CatMascotComponent` globally in `AppComponent` (`position: fixed` layer using GPU `transform: translate3d(x, y, 0)` with `pointer-events: none` on wrapper and speech bubble, `pointer-events: auto` only on the pixel cat sprite).
   - Restore `b9b5261` cat sprite & gravity/jumping/mouse-play/drag-drop physics, enhanced with target-seeking jumps/trots, viewport edge clamping, speech bubble auto-positioning, `prefers-reduced-motion` static-park support, and a navbar pause/sleep toggle (`🐾` / `Nya-Bot`).
   - Create `src/app/shared/directives/cat-target.directive.ts` (`[appCatTarget]`) and wire Experience cards (`Serdimpre`, `TMD`), Project cards (`LEsys`, `Snap360`, `NeoCharge`, `TecnoGames`), Pipeline nodes, Stack pillars, CV button, and 1-Click Copy buttons so hovering/focusing/tapping sends bounding rect + contextual ES/EN quip and illuminates `.cat-visited`.

3. **Retro-Cyber "Chispa" Without Losing Readability:**
   - Serve `DarkCity.gif`, `Tokyo.gif`, `Room.gif` from `public/scenes/` (`scenes/*.gif`) so `<base href="/portafolio-nasrizerbeh/">` resolves cleanly in dev, SSR, and production.
   - Add low-opacity masked atmospheric bands in Hero pipeline (`DarkCity.gif`), Experience header strip (`Tokyo.gif`), and Projects header strip (`Room.gif`) with dark high-contrast scrims.
   - Add animated metric counters (`-60%`, `2+`, `4`, `2025`) via `appCountUp` directive, corner pixel-frame brackets on featured cards, subtle CRT scanline overlay (`opacity: 0.025`, `pointer-events: none`), blinking terminal cursor, and `@media (hover: hover)` interactions.

4. **Responsive & Overflow Audit (`320px`, `360px`, `375px`, `768px`, `1024px`, `1280px`):**
   - Fix `min-width: 0` across flex/grid children, remove awkward `text-overflow: ellipsis` on pipeline metrics, ensure navbar fits `320px` and `1024px` without crowding, and enforce `scrollWidth <= innerWidth`.

5. **Docs & Verification:**
   - Update `docs/design-system.md`, `docs/design-system-showcase.html`, and `docs/design-system.pdf`.
   - Add/update Karma unit tests and verify `npx tsc --noEmit`, `npm run build` (0 warnings), and `npx ng test --watch=false --browsers=ChromeHeadless`.
