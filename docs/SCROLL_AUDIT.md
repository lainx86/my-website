# Scroll review · 20 December 2026

Reviewed the [storyboard](STORYBOARD.md), [book notes](evidence/book/README.md), [binding checks](evidence/binding/README.md), [architecture](TECHNICAL_ARCHITECTURE.md) and [Phase 6 measurements](evidence/phase-6/README.md). At the initial review only the unexpected scroll received a new browser probe. The original audit made no site changes.

## 1. Fixed locally · Unexpected return to About

In Chromium at 1440 × 900 with SwiftShader WebGL 2, delay the David module on a direct visit to /#about. Scroll up 550 px and wait for the wheel to settle. Release the module without further input. The folio changed from 02 to 01 on wheel input, then back to 02 on its own. The document offset changed from 350 to 4,869 px as the opening expanded. The About section top moved from 550 px below the viewport top to 819 px above it. The change of chapter establishes the jump independently of the new document height.

[Opening layout](../src/scripts/motion/painting.ts) now reads the actual position before expanding the chapters. The [regression test](../tests/painting.chromium.spec.ts) delayed David under Chromium with SwiftShader WebGL 2. The reader stayed on Home at 350 px. Direct About visits still landed at 26%. Astro check, the 13-page build and 12 focused Chromium tests passed. Physical devices remain unverified.

## 2. Reading distances from the current design

Desktop with motion enabled at 900 px viewport height. Calculated from the scroll ranges, with three selected works.

| Reading interval | Earlier | Revised |
| --- | ---: | ---: |
| About with both paragraphs fitting | 1,575 px | 450 px |
| First spread before the turn | 1,890 px | 270 px |
| Between turns | 1,530 px | 540 px |
| Final spread before the binding | 990 px | 270 px |
| Journal titles | 1,044 px | 504 px |

About keeps 87.5 svh on each side of the biography and now lands at 40%. The desktop book retains 80 svh per turn. A fitted narrow book uses 110 svh per turn including pauses. Journal keeps its 40 svh entrance and 44 svh exit. See the [updated map](STORYBOARD.md).

## 3. Historical performance evidence

Phase 6 measured a median 83.4 ms and p95 516.6 ms between animation frames on desktop Home under SwiftShader. The desktop Interlude p95 was 100 ms. These older samples do not establish current physical GPU performance or measure the new book. A scripted preview has no real-time frame rate evidence. Physical GPU, trackpad and phone checks remain open.

### Current desktop measurements and book changes

Run `node tests/scroll-performance.mjs` against a production preview started as described in the [README](../README.md#preview-and-test). Set `BASE_URL` when using a different port. Run separately from other tests. The [script](../tests/scroll-performance.mjs) uses 1440 × 900 Chromium 160.0.8195.19, DPR 1, SwiftShader and forced WebGL 2. Each range has 20 steps forward and 20 back after loading. Values are median / p95 requestAnimationFrame intervals in milliseconds, not GPU timings.

| Segment | Baseline | Final A | Final B |
| --- | ---: | ---: | ---: |
| Home | 16.7 / 166.7 | 16.7 / 99.9 | 16.7 / 149.9 |
| Project page turn | 116.6 / 933.3 | 16.7 / 16.8 | 16.7 / 16.8 |
| Architectural leaves | 283.3 / 866.6 | 33.2 / 50 | 33.3 / 50 |
| Tear and ASCII | 766.6 / 1983.2 | 33.3 / 50 | 33.3 / 50 |
| Interlude | 16.7 / 266.7 | 16.7 / 133.3 | 16.7 / 133.3 |

The [book](../src/scripts/scene/book.ts) skips projected strips outside the canvas. Its [shadow](../src/components/sections/Work.astro) moves as a separate gradient through transform and opacity. The [binding](../src/scripts/scene/binding.ts) caches fragment origins and defers reading the Skills rectangles until alignment. Paper and character buffers request a read-optimized Canvas 2D context.

In a trial with just the canvas changes, the tear median fell to 33.4 ms while the book median rose to 400 ms. The final two runs include the CSS changes. The measurements cannot attribute the full difference to one change. The opening and hall renderers were unchanged and still show long intervals. A physical GPU, phone, trackpad and WebGPU performance remain untested.

## 4. Scroll response · Audit only

The [homepage driver](../src/scripts/home.ts) advances [Lenis](../src/scripts/scroll.ts) from GSAP. The audit used the existing lerp of 0.16 and native touch handling. No configuration or production code changed.

### Findings in priority order

1. **A small reversal may never move the page upward.** At the start of Projects, a +250 px wheel event followed by −60 px arrived 83 ms apart in each of three trials. At reversal the page had moved 138 px. It continued down 52 px to +190 px every time. Lenis 1.3.30 adds the second delta to the previous target. The new target is still below the reader. A full −250 px reversal started moving up in 14–17 ms and returned to the original position. Test stopping the pending movement on a deliberate direction change before raising the global lerp. Check small alternating trackpad deltas separately.
2. **A manual project choice can jump back.** With the book at its first spread, hovering the last page number selected The Compass Mark. A +12 px wheel input returned the display to Relay. The document moved only 12 px. [Archive motion](../src/scripts/motion/archive.ts) releases the manual selection on wheel input and resumes at the previous physical scroll position. Test keeping the chosen spread as the starting point for subsequent travel. Preserve keyboard, Back and reverse navigation.
3. **Fast input exposes intermittent stalls in the book.** Four +480 px events reached +1,920 px in all trials. In the [comparison](evidence/scroll-response/book.json), the time from the last wheel event to the last scroll event was 4,266 / 2,706 / 803 ms with turns and 812 / 833 / 816 ms with the book module blocked. One step between recorded scroll events reached 852 px, exceeding the 720 px turn distance. This can hide part of a turn. The input spacing varied and the animated path ran first. These data warrant profiling the first turns on hardware. They cannot isolate a specific rendering cost or show how much of the final delay was visually noticeable.
4. **Fine input retains momentum.** Twelve +12 px wheel events moved exactly 144 px. Of that distance, 42–43 px followed the final input, with the last change 467 ms later. This is a synthetic fine-wheel sequence. A physical trackpad supplies its own momentum and needs separate testing. Pressing Shift during a single +250 px input stopped the pending motion immediately in all three trials. The driver interrupts on any keydown, including modifiers.

### Single wheel event

Medians of three trials per segment in the [recorded run](evidence/scroll-response/wheel.json). All 24 trials finished exactly 250 CSS px below the start. Times are milliseconds from receipt of the wheel event in the browser. The last change includes the tail of the easing curve. These readings measure document scroll events, not the time of a physical gesture or presentation of a painted frame.

| Segment | First position change | 90% of distance | Last change |
| --- | ---: | ---: | ---: |
| Home | 16 | 250 | 711 |
| About | 16 | 250 | 650 |
| Experience | 17 | 250 | 650 |
| Project turn | 17 | 250 | 651 |
| Paper tear | 33 | 266 | 661 |
| Skills | 17 | 250 | 652 |
| Journal | 17 | 250 | 650 |
| School of Athens | 17 | 434 | 943 |

The first project turn took 1,859 ms to finish despite reaching 90% in 250 ms. Hall readings for 90% were 251, 434 and 445 ms. The common damping setting alone does not explain this variation. Keep the current global setting until direction changes, manual selection and the slowest segments are checked separately.

### Reproduction and limits

Use a fresh [production preview](../README.md#preview-and-test) and run the [probe](../tests/scroll-response.mjs) separately from other tests. Set BASE_URL if the preview is outside port 4321. The probe uses Chromium 160.0.8195.19 at 1440 × 900, DPR 1, SwiftShader WebGL 2 and Playwright wheel input. It positions the page before each trial. Only wheel input drives the timed movements. The comparison blocks the optional book module for the fallback trials in that browser session only.

```sh
node tests/scroll-response.mjs
node tests/scroll-response.mjs --compare-book
```

Astro check passed, 13 pages built and 12 focused Chromium tests passed. Coverage included keyboard and wheel interruption, direct links, touch emulation, menu scrolling, resizing, reduced motion, returning to Home while loading and reversing the book. Physical input latency, trackpad behaviour, WebGPU and other browsers remain unmeasured.
