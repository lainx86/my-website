# Phase 6 · Whole-site review

[Implementation plan](../../IMPLEMENTATION_PLAN.md) · [Storyboard](../../STORYBOARD.md) · [Technical architecture](../../TECHNICAL_ARCHITECTURE.md)

## Reading the sequence

Open the [desktop](desktop.jpg), [portrait](portrait.jpg) and [landscape](landscape.jpg) sheets. Read each sheet from left to right. The first eight frames show the eight chapters in order. The ninth shows Interlude after enabling reduced motion on the return trip. For closer views see the [opening](../phase-3/README.md), [middle](../phase-4/README.md) and [closing](../phase-5/README.md) comparisons.

At 1440 × 900 the journey from Home to the finished invitation measures 29,250 CSS pixels, matching the 3,250 vh desktop map. The longer pauses keep the biography, job descriptions, project summaries and article titles available for reading. Direct links jump to their reading positions. At 390 × 844, the same journey went from 17,895 to 17,473 px. At 844 × 390 it went from 11,463 to 11,268 px. Contact saves half a viewport on each compact layout. On short screens the footer still follows in normal scroll order.

## Measurements

Compare the [Phase 5 build](before.json) and [Phase 6 build](after.json) in the same working tree based on `27af27e`. Each file records one local production preview run in Chromium 160.0.8195.19 with SwiftShader, forced WebGL 2 and DPR 1. Each viewport used a fresh context. The two smaller views enabled touch emulation. Run the [review script](../../../tests/review.mjs) using the [preview instructions](../../../README.md#preview-and-test) separately from the test suite.

Each entry gives the median and 95th percentile animation frame interval in milliseconds, **before → after**. A scripted move samples 25 steps forward and 25 back. Home covers 22–89%, Interlude 25–92% and Contact 14–79%. These are browser callback intervals during scroll, including compositing and scheduling delays. They do not isolate GPU work.

| Viewport | Home | Interlude | Contact |
| --- | --- | --- | --- |
| 1440 × 900 | 83.4 / 433.4 → 83.4 / 516.6 | 16.7 / 116.7 → 16.7 / 100 | 16.7 / 16.7 → 16.7 / 16.8 |
| 390 × 844 | 16.7 / 16.7 → 16.7 / 16.7 | 16.7 / 16.8 → 16.7 / 16.8 | 16.7 / 16.8 → 16.7 / 16.7 |
| 844 × 390 | 16.7 / 16.7 → 16.7 / 16.8 | 16.7 / 16.8 → 16.7 / 16.7 | 16.7 / 16.8 → 16.7 / 16.7 |

**Desktop Home still stalls.** Its tail was worse in the second recording. The [earlier opening prototype](../phase-3/README.md) also showed long intervals under software rendering, with a different sampling run. A separate trial reducing the long edge to 960 px during slow frames produced 100 / 650 ms on desktop. We kept the 1,440 px cap to preserve detail. One run per variant cannot establish a speedup or attribute a regression to a specific change.

- The [original site](../phase-2/README.md) moved 38 px after 21 ms and reached 250 px after 662 ms from one desktop wheel event. Phase 5 recorded 40 px at 16 ms and 250 px at 651 ms. Phase 6 recorded 38 px at 16 ms and 250 px at 661 ms. These times measure browser events at the start of Home.
- Initial decoded JavaScript rose from 152,326 bytes originally to 171,780 in Phase 5 and 172,452 in Phase 6. With both rooms visited, the total rose from 1,018,510 to 1,019,182 bytes. The shared deferred module is 837,423 bytes. Vite still warns above 500 kB. The opening canvas attached at 647, 434 and 425 ms respectively. Attachment precedes any guarantee of presentation.
- Encoded image bodies requested along the route went from 6,363,572 to 6,363,014 bytes on desktop, 3,950,326 to 2,445,416 in portrait and 3,981,446 to 2,476,536 in landscape. Most of the compact saving comes from the 2,560 px hall texture. High-density phones may still select the larger scan.
- Contact recorded 48 layout passes over 50 intervals on all three screens, down from 74. The mark now uses a transform and a premeasured destination. In the hall the camera no longer redraws identical poses during the initial enlargement and final fade.
- After each of two Home–Interlude round trips the WebGL balance was 7 textures, 23 buffers and 5 programs. Turning on reduced motion returned all three counters to zero. The counts track creation and deletion calls in these categories. Resident GPU memory remains unknown.

## Content and exports

The [portfolio plate](../../../public/images/compass-plate.webp) and [sharing image](../../../public/images/compass-mark.jpg) were regenerated and inspected at 1,440 × 1,080 and 1,200 × 630. Cell (46, 27) still samples the robe. The [tagged résumé](../../../public/feby-syarief.pdf) fits one A4 page, names Three.js and retains its draft notice. The biography and tools are drafts, the work history is a sample and Relay and Strata remain concepts. The production HTML includes 203 local links with valid destinations and 24 images with alt attributes. Eight pages containing provisional information carry `noindex`.

## Browser checks and remaining limits

Astro checked 54 files with zero errors, warnings or hints. The production build generated 13 pages. The combined Playwright process received SIGTERM after 69 passes. Separate WebKit and remaining Chromium and Firefox runs completed the suite. Matching the results against `npm test -- --list` verified all 90 distinct cases across Chromium (40), Firefox (25) and WebKit (25). Both WebGPU and forced WebGL 2 rendered both rooms in Chromium using SwiftShader.

The [portfolio tests](../../../tests/portfolio.spec.ts) cover the skip link, Tab and Shift+Tab between Journal and Contact, Back and Forward, the legacy work link, direct navigation, wheel interruption, ASCII pause, independent menu scrolling and credits at 568 × 320. The credit panel fits below the masthead and its last link can receive focus. The suite also covers no JavaScript, live motion changes, résumé download and axe scans of all 13 pages with motion reduced.

The [graphics tests](../../../tests/painting.chromium.spec.ts) check composited pixels, forward and reverse movement, Home and End, emulated touch, rotation and alignment of the period. They exercise missing or delayed assets, initialization failure, synthetic persisted page events and forced WebGL context loss. A late Raphael module must leave the reader at Contact after motion is disabled. Clipboard writes use a test double.

An additional Chromium WebGL 2 check used a 390 × 844 emulated phone at DPR 2. Direct Contact showed the email with no scene canvas mounted. After visiting Home and the hall, the browser had requested the full Raphael scan. Synthetic persisted page hide and show restored a single canvas at 57.0% of the hall. A separate freeze and resume retained the same offset but emitted no visibility changes in headless Chromium.

No physical GPU was exposed in this environment. Test the desktop opening on hardware first, then check trackpad pacing, high-density phone detail, real touch latency, background tab restoration and actual WebGPU device loss. No publication was attempted.
