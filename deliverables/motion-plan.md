# Motion & Interactive Three.js Plan — 新昌县久鼎机械有限公司 (JUDINTECH)

## Overview
- **Scenes planned**: `4` orchestrated motion & Three.js scenes (`hero-carousel-odometer`, `three-machining-lab`, `bounded-viewport-reveal`, `case-license-faq-interactions`).
- **External candidates evaluated**: `4` inspected in live Chromium (`antigravity.google` [HTTP 200], `protolabs.com` [HTTP 200], `spaleck.eu` [HTTP 200], `openai.com/index/gpt-6-astra/` [inspected & dark surface explicitly rejected per `"不要黑色调的"`]).
- **Selected Anli Library Reference Patterns**: Inspected `original-product-mega-menu`, `original-grouped-faq`, `original-cards-motion`, `original-certificate-motion`, `original-hero-motion`, `original-why-us-bento` via `anli_library` MCP; reimplemented with identical keyboard/accessibility/viewport contracts inside clean `#ffffff` React components (excluding Shadow DOM off-white `#f1f7f6`/`#f2f1e9` styles to strictly obey `VIS-WHITE-SURFACE-NO-BLUE-BG`).

## 4 Choreography Scenes
1. **MOT-JD-01 — Daylight Hero Carousel & Spindle Metrics Strip**: Smooth cubic-bezier slide transitions across all 3 `banner背景图` (`3840x1600`) with Previous/Next/Dots/Pause controls + viewport-triggered `tabular-nums` capacity counters (`2014`, `1,600 m²`, `37` machines, `300K–500K pcs/mo`, `98%+ OTD`).
2. **MOT-JD-02 — Light-Stage Procedural Three.js Multi-Axis Machining & Feeder Studio (`#three-machining-lab`)**:
   - Signature 3/4 isometric WebGL engineering bench integrated into `#ffffff` via CSS `mask-image: radial-gradient(ellipse 84% 84% at 50% 50%, #000 66%, transparent 100%)`.
   - Switchable 3D models matching real Judintech production: `Woodworking Feeder Stand (Italy Export)`, `RFCZ20 Stepped Textile Shaft`, and `ME1160 Cast Bracket Housing`, animated across 4 verifiable stages (`01 Turning` -> `02 CNC Milling` -> `03 Gear & LIZZINI Grinding` -> `04 Sample-Matched QC`).
   - Application/batch selector updates machining parameters & pre-fills `#rfq-inquiry` smoothly, with explicit SVG CAD fallback under `prefers-reduced-motion: reduce` or missing WebGL.
3. **MOT-JD-03 — Strict Per-Section Viewport Reveal (`Reveal`)**: Native `IntersectionObserver` (`threshold: 0.1`, rootMargin `0px 0px -4% 0px`) strictly awaiting genuine viewport entry (zero global timer consumption, passing 16s top-stay `VIS-MOTION-NO-PREMATURE-COMPLETION` check).
4. **MOT-JD-04 — Interactive Mega Menu, Non-Standard Cases & License Lightbox, FAQ Accordion & Quote Cart**: Accessible keyboard-first navigation dropdown, interactive lightbox zoom on `营业执照.jpg` and `非标案例/*.jpg`, 4-group FAQ collapse, and interactive RFQ drawer.

## Readiness Verification Plan
- **Desktop (`1440px`)**: `PASS` — 0 horizontal overflow, single-screen Three.js stage <= 760px height, GPU-composited transforms only.
- **Mobile (`390px`)**: `PASS` — Responsive 300px WebGL viewport with `>=44px` tap controls, top-image / bottom-panel mobile Banners.
- **Reduced Motion (`prefers-reduced-motion: reduce`)**: `PASS` — Immediate static opacity `1`, procedural Three.js snaps cleanly to crisp architectural frame `01` or SVG schematic fallback.
