# Bundle consistency repair

**Goal:** Resolve broken default images, excessive spacing, clipped cards and unreadable scroll content shown in the rejection screenshots.
**Architecture:** Preserve the nine Lit component APIs and merchant configuration. Package optimized default images with the JavaScript, use content-driven layouts inside the component host, and keep animation progressive.
**Tech stack:** Lit, Vite, Motion, Node and Playwright.
**Spec:** User rejection screenshots supplied on 2026-12-01.

## Constraints and review focus

Preserve component identifiers, RTL, product integration and merchant image overrides. Check narrow hosts inside wide windows, mobile, reduced motion, failed media and lists with variable length. Do not publish or submit automatically.

## Tasks

- [x] Add browser regression checks for image loading without the local upload endpoint, reasonable section heights, contained cards, readable text and all gallery entries.
- [x] Run those checks against the current implementation and record the failures.
- [x] Package optimized images and resolve legacy local default paths without changing custom remote URLs.
- [x] Replace scroll-sized empty layouts with responsive grids and normal document flow. Make reveals readable at rest.
- [x] Run browser checks at desktop, narrow host and mobile sizes, then build and inspect the committed distribution output.


## Correction after user review

The initial replacement of authored layouts with static grids was rejected by the user. The seven component sources and shared motion were restored from the pre-change commit. Only default-image packaging remains in the component runtime. Layout tests no longer impose static-grid behavior; scroll-interaction regression tests now protect the original behavior. Original submission-layout issues still require targeted investigation that preserves this design.
