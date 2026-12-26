# Design QA

- Source visual truth:
  - `C:\Users\Lenovo\AppData\Local\Temp\codex-clipboard-cb4c78a7-6192-4155-b81e-4c98d3bd859a.png` — user-marked Project Experience interaction target.
  - `D:\360MoveData\Users\Lenovo\Documents\ChatGPT\最终网页作品集\public\core-page.png` — exact default-state artwork used by the existing site.
  - `D:\作品集内容\DEEPA智能助手设计改版项目.png`
  - `D:\作品集内容\“灵感创作计划”运营活动项目.png`
  - `D:\作品集内容\“灵感创作计划”AI视频项目.png`
- Source pixels: `core-page.png` and all three project covers are 7680 × 4320. The baseline was normalized to `public/core-page-1920-qa.png` at 1920 × 1080 for comparison.
- Implementation URL: `http://localhost:3000/?project-hover=final#featured`.
- Implementation screenshot evidence: Codex in-app Browser tab 7, inline browser capture labelled `IMPLEMENTATION — in-app Browser at 1920×1080, default state` in this task. The browser provider does not expose a persistent filesystem path for its screenshot bytes.
- CSS viewport: 1920 × 1080, device-pixel ratio 1. Mobile resilience was also checked at 390 × 844.
- States compared: default, 01 expanded preview, 03 expanded preview, 04 expanded preview, three detail pages, and return-to-portfolio state.

**Findings**

- No actionable P0/P1/P2 issue remains.
- Fonts and typography: the default Project Experience typography remains embedded in the original `core-page.png`, so browser font substitution cannot change its glyphs, weights, spacing, wrapping, or hierarchy. Detail-page labels use the existing site sans-serif stack and are secondary to the supplied project cover.
- Spacing and layout rhythm: the source stage remains exactly 1920 × 1080. Interactive rows measure `x=1140`, `w=780`, `h=115.98`; their top edges align to the original artwork at `y=555.98`, `789.05`, and `903.95`. The expanded preview keeps the same 780 px width and grows upward.
- Colors and visual tokens: the original grayscale base artwork is unchanged in the default state. Hover adds only a restrained translucent row highlight and the supplied full-color project cover.
- Image quality and asset fidelity: all three supplied 7680 × 4320 images were optimized to 1920 × 1080 WebP previews. Browser checks report each image complete at natural size 1920 × 1080. No placeholder, CSS illustration, or synthetic asset replaces supplied imagery.
- Copy and content: project numbers and names match the source list. Routes map 01 to DEEPA redesign, 03 to the inspiration campaign, and 04 to the AI video project.
- Icons: no new decorative icon was introduced.
- Accessibility and motion: 01, 03, and 04 are semantic full-row links with descriptive labels and keyboard focus states. The same preview is available on focus. Reduced-motion users receive non-animated state changes. 02 has no link, hover, or focus target.

**Full-view comparison evidence**

- The normalized 1920 × 1080 source and the 1920 × 1080 browser implementation were emitted together in one comparison input.
- Default-state composition, crop, text, dividers, grayscale image treatment, and black outer background match because the original `core-page.png` remains the visible base layer.
- The only browser-owned visual outside the artwork is the native scrollbar at the far right; it does not alter the stage dimensions or layout.

**Focused-region comparison evidence**

- 01 preview final state: `x=1140`, `y=118.23`, `w=780`, `h=438.75`, preserving exact 16:9 proportion.
- Computed preview radius is exactly `16px`; final clip path is `inset(0px round 16px)` and opacity is 1.
- Computed image fit is `object-fit: cover`; because source and preview are both 16:9, no crop or stretch occurs.
- Keyboard focus order is 01 → 03 → 04. The sequence skips 02, confirming that 02 was not modified.

**Comparison history**

1. P2: returning from a project detail page initially changed the URL to `#featured` but the intro controller left the viewport at the top of the portfolio.
   - Fix: added a hash-aware mount effect in `FeaturedSection` that restores the Project Experience section after the page is ready.
   - Post-fix evidence: at 1920 × 1080 the featured stage measures `x=0`, `y=0`, `w=1920`, `h=1080` with `scrollY=2160`; the clean-tab check also returned with the stage at `y=0`.
2. P1: `next/link` produced a Vinext hot-update React hook error on the detail-page return control.
   - Fix: replaced it with a native same-origin anchor, appropriate for this static site.
   - Post-fix evidence: a fresh in-app Browser tab loaded the portfolio, opened 01, and returned to `/#featured` with zero console warnings or errors.

**Primary interactions tested**

- 01, 03, and 04 each reveal the correct preview above the unchanged row.
- The expanded image keeps fixed row width, 16:9 proportion, and 16 px rounded corners.
- 01 opens `/projects/deepa-redesign`.
- 03 opens `/projects/inspiration-campaign`.
- 04 opens `/projects/inspiration-ai-video`.
- Every detail page shows the matching cover and a working `返回作品集` control.
- Returning lands directly on `#featured` rather than the intro.
- 02 remains a non-interactive part of the base artwork.
- At 390 × 844 the 16:9 stage remains centered on black without horizontal overflow; tap targets remain mapped to the scaled rows.
- Fresh-tab browser console: zero warnings and zero errors.

**Implementation Checklist**

- [x] Preserve the original default Project Experience page.
- [x] Add upward-growing previews only to 01, 03, and 04.
- [x] Keep preview width fixed to the source list width.
- [x] Use supplied project covers with correct aspect ratio and 16 px radius.
- [x] Leave 02 unchanged.
- [x] Add three accurate project routes and return links.
- [x] Verify desktop, mobile, keyboard access, route mapping, build, TypeScript, lint, assets, and clean browser console.

**Follow-up Polish**

- None required for this scoped build. Project body content remains intentionally empty for the user's next step.

final result: passed

## DeepA page 113 replacement — 2026-09-22

- Replaced `public/deepa-redesign/113.png` with `D:\360MoveData\Users\Lenovo\Desktop\113.png`.
- Verified the replacement matches the supplied 7680 × 4320 source image byte-for-byte and returns HTTP 200 at `/deepa-redesign/113.png`.
- Kept the DEEPA gallery order, inserted videos, routes, and all other project assets unchanged.

final result: passed

## About frame alignment — 2026-09-22

- Matched the supplied `D:\360MoveData\Users\Lenovo\Desktop\26.png` composition using the existing intro video frame plus the supplied transparent `Frame 1597881833.png` text layer.
- Reconfirmed `public/intro-text-about.png` is byte-for-byte identical to the supplied Frame image.
- Kept `public/intro-scrub-1080p.mp4` unchanged so the scroll-driven character animation remains intact.

final result: passed

## About page replacement — 2026-09-22

- Replaced `public/intro-text-about.png` with `D:\360MoveData\Users\Lenovo\Desktop\Frame 1597881833.png`.
- Verified the replacement matches the supplied 2716 × 1956 source image byte-for-byte.
- The replacement keeps the existing homepage scroll interaction and leaves all other pages, routes, videos, and assets unchanged.

final result: passed

## DeepA page replacements — 2026-09-22

- Replaced `public/deepa-redesign/107.png` with `D:\360MoveData\Users\Lenovo\Desktop\107.png`.
- Replaced `public/deepa-redesign/118.png` with `D:\360MoveData\Users\Lenovo\Desktop\118.png`.
- Verified both assets return HTTP 200 from the local site with the new file sizes.
- No other page, ordering, route, or video was changed.

final result: passed

## Supplied page replacements — 2026-09-22

- Replaced `public/deepa-redesign/112.png` with `D:\360MoveData\Users\Lenovo\Desktop\112.png`.
- Replaced `public/inspiration-campaign/125.png` with `D:\360MoveData\Users\Lenovo\Desktop\125.png`.
- Verified both assets return HTTP 200 from the running local site at `/deepa-redesign/112.png` and `/inspiration-campaign/125.png`.
- No route, ordering, video, or surrounding page code was changed.

final result: passed

## Mouse-driven water distortion QA — 2026-09-19

- Motion reference: `D:\作品集模板\运营活动AI视频\屏幕录制 2026-09-18 153819.mp4` (2176 × 1088, 30 fps, 9.07 s).
- Implementation: a local WebGL2 refraction canvas samples only the media beneath the pointer. It introduces no coloured overlay, glow, ring, particle, cursor replacement, or DOM trail.
- Verified states: intro start frame, intro end/about frame, work-experience screen, and a project detail page.
- Pointer response: slow movement produces a restrained local refraction; faster lateral movement increases displacement and leaves a short directional wake. The field remains continuous along the pointer path and damps to a transparent canvas after approximately 1.25 s.
- Scroll independence: one downward wheel gesture still drives the intro video from 0 to 4.04 s; the next deliberate wheel gesture advances to the work-experience screen. The water component registers no wheel listener and the overlay is `pointer-events: none`.
- Performance controls: the effect is limited to a 560 × 560 region, caps rendering DPR at 1.35, uploads only the local media crop, stops its animation loop after the wake expires, and is disabled for coarse pointers and reduced-motion preferences.
- Browser evidence: the local in-app Chromium reported a 756 × 756 WebGL canvas at DPR 1.35, four active homepage media sources, successful live distortion, natural decay, and zero new console warnings or errors.
- Validation: `npx tsc --noEmit`, `npm run build`, and `npm run lint` passed. Lint retains only the project’s existing `<img>` optimization warnings.

final result: passed

## Work experience page replacement — 2026-09-22

- Replaced `public/work-experience.png` with `D:\360MoveData\Users\Lenovo\Desktop\113.png`.
- Verified the replacement matches the supplied 7680 × 4320 source image byte-for-byte.
- No homepage motion video, scroll logic, project links, routes, or other page assets were changed.

final result: passed
