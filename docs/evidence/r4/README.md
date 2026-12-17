# R4 · From point to axle and sky to period

[Scene timings](../../STORYBOARD.md) · [Implementation](../../TECHNICAL_ARCHITECTURE.md) · [Revision checklist](../../IMPLEMENTATION_PLAN.md#r4--opening-and-closing-accents)

## Reading the frames

The Clock, Sky and Period links open paired strips. Read the top row from left to right, then the bottom row from right to left. Each column within a strip shows the same scroll position on both passes. The captures use Chromium, WebGL 2 via SwiftShader, DPR 1 and touch emulation on the two smaller screens.

| Viewport | 02.3 → 03.1 | 07.3 | 07.3 → 08.2 | Opacity fixed at 1 | Reduced motion and direct entry |
| --- | --- | --- | --- | --- | --- |
| 1440 × 900 | [Clock](1440-clock.jpg) | [Sky](1440-sky.jpg) | [Period](1440-point.jpg) | [Action](1440-opaque.jpg) | [Still](1440-still.jpg) |
| 390 × 844 | [Clock](390-clock.jpg) | [Sky](390-sky.jpg) | [Period](390-point.jpg) | [Action](390-opaque.jpg) | [Still](390-still.jpg) |
| 844 × 390 | [Clock](844-clock.jpg) | [Sky](844-sky.jpg) | [Period](844-point.jpg) | [Action](844-opaque.jpg) | [Still](844-still.jpg) |

- **Clock** · Desktop shows About 93% and 98.4%, then Experience 6% and 11.5%. Stacked views show −1%, 1%, 12% and 23% relative to the clock’s own entry after the jobs. Watch the clearance around the small wheels, the index above the large dial and the first contact.
- **Sky** · Interlude 78%, 89%, 95% and 98.4%. Follow Plato’s finger, the held sky, the inner edge of the arch and the closing curve.
- **Period** · Interlude 99.9%, then Contact 23%, 42% and 55%. At 42% the point is already in place. At 55% the heading owns the period.
- **Action** · The moving objects have opacity fixed at 1. The top row follows the axle, approach, engagement and fingertip. The second row shows the arch, point, approaching words and period. Position, clipping and visibility carry the action in both cuts.
- **Still** · Experience, Interlude and Contact after a live switch to reduced motion, then a fresh visit to `/#contact` with motion enabled. The short landscape page allows scrolling to the footer.

## Registration

[See the spoke and both pinions at full scale](engagement.jpg) at 1%, 6%, 9% and 11.5% of Experience. The first review exposed a second silhouette behind the pinions and a jump on the first forward step. Applying opacity to the SVG hatch fill and setting the pinions 48 drawing units clear before the timeline starts removed both. The [clock tests](../../../tests/engagement.chromium.spec.ts) compare the approach with the return, measure the spoke against the fixed index and check that both pinions wait for contact. The 48, 28 and 24 tooth wheels keep equal pitch travel. The four-tooth feed into Projects is unchanged.

The opening in the paper now sits inside the painted rim. At the held projection it spans 58 units either side of the center, from 25.5 units above to 8 below. The [painting tests](../../../tests/painting.chromium.spec.ts) compare the fingertip with the original scan, sample the sky and paper, trace the point to the period and check that returning to Home clears the clip on the shared canvas.

| Viewport | Last sky point, CSS px | Point at 42% and period at 55%, CSS px |
| --- | --- | --- |
| 1440 × 900 | (720, 499.5) | (1080.4, 453.3) |
| 390 × 844 | (195, 458) | (199.1, 372.7) |
| 844 × 390 | (422, 235) | (573.1, 201.3) |

The point measures 9 CSS pixels across at the cut. The center and diameter of the landed point and the period agree to the recorded tenth of a pixel in both directions. The phone title uncovers one line at a time. Direct visits show the finished invitation without loading a room. Reloading during a native smooth scroll can restore an intermediate position in Chromium. A reload after reaching Contact at 390 × 844 returned to the invitation.

## Whole journey

Compare the [Phase 6 run](../phase-6/after.json) with the [current run](metrics.json). Both use the [review script](../../../tests/review.mjs) in Chromium 160.0.8195.19 against a local production build with forced WebGL 2. Each cell gives the median and 95th percentile frame interval in milliseconds, Phase 6 → R4. Each sample covers 25 steps forward and 25 back. The ranges are Home 22–89%, Interlude 25–92% and Contact 14–79%. The sky-to-ink cut beyond 92% is covered by the frames and pixel tests above.

| Viewport | Home | Interlude | Contact | Travel in both runs |
| --- | --- | --- | --- | --- |
| 1440 × 900 | 83.4 / 516.6 → 133.3 / 766.7 | 16.7 / 100 → 16.7 / 133.3 | 16.7 / 16.8 → 16.7 / 16.7 | 29,250 px |
| 390 × 844 | 16.7 / 16.7 → 16.7 / 33.3 | 16.7 / 16.8 → 16.7 / 33.2 | 16.7 / 16.7 → 16.7 / 16.7 | 17,473 px |
| 844 × 390 | 16.7 / 16.8 → 16.7 / 33.3 | 16.7 / 16.7 → 16.7 / 33.3 | 16.7 / 16.7 → 16.7 / 16.8 | 11,268 px |

Desktop Home remains the slowest part on this software renderer. The [first R4 pass](first-run.json), before the pinion start position was corrected, measured 83.4 / 483.3 ms on Home. The final pass recorded longer intervals on both Home and Interlude than Phase 6. The variation calls for a repeat on a physical GPU before drawing conclusions about pacing. A 250 px wheel input first moved 38 px after 21 ms and reached 250 px after 665 ms. Phase 6 measured 38 px after 16 ms and 250 px after 661 ms. These are single runs. Scheduling and compositing affect the intervals.

Initial decoded JavaScript went from 172,452 to 189,831 bytes. The complete journey went from 1,019,182 to 1,039,026 bytes of decoded JavaScript. Desktop image transfers fell from 6.36 MB to 5.95 MB. The compact transfers grew from 2.45 MB to 2.52 MB in portrait and from 2.48 MB to 2.53 MB in landscape. The comparison includes the ASCII transition and all four revisions. R4 adds no artwork.

Each viewport retained seven textures, 23 buffers and five programs after both round trips between Home and Interlude. All three counts returned to zero when reduced motion was enabled.

Read the eight chapters in order in the [desktop](1440-journey.jpg), [portrait](390-journey.jpg) and [landscape](844-journey.jpg) sheets. The compact middle chapters use ordinary document flow.

## Verification and limits

**All 124 Playwright cases passed in one final run** across Chromium, Firefox and WebKit with two workers in 4.1 minutes. Astro checked 64 files with zero diagnostics. The production build generated 13 pages. Vite still warns about the deferred studio chunk of 837,423 bytes. The two painting paths rendered in Chromium using SwiftShader with WebGPU and forced WebGL 2. The [portfolio](../../../tests/portfolio.spec.ts) and [selection](../../../tests/selection.spec.ts) tests also ran in Firefox and WebKit. Coverage includes keyboard and history, hashes, resizing, emulated native touch, no JavaScript, live reduced motion, delayed assets, failed graphics initialization, synthetic page restoration and forced WebGL context loss.

The first run exposed a desktop test that centered the clock 38 px before the new handoff. It now checks the section boundary. The first run of the expanded suite passed 123 of 124 cases. The remaining comparison failed on a rounding difference smaller than a trillionth of a drawing unit between two screen transforms. After comparing those measurements to six decimal places, all three engagement cases passed on the same build.

Check Home on a physical GPU next. Trackpad pacing, phone latency and image detail, actual tab restoration and WebGPU device loss still need hardware review. The visual review used captured frames. No external viewer review or release took place.
