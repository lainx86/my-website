# Phase 3 · From the cup to the clock

[Implementation plan](../../IMPLEMENTATION_PLAN.md) · [Staging differences](../../STORYBOARD.md) · [Reconstructed surfaces](../../ASSET_MANIFEST.md#opening-reconstruction) · [Earlier compass study](../phase-2/README.md)

[Watch Home → About → Home](opening.mp4). The recording steps through the built site at 1024 × 640 on Chromium WebGL 2. It samples 30 equal intervals in each chapter in each direction. The 121 frames play at 10 fps for visual review. Each direction was captured by scrolling the page. Browser timing was sampled separately below.

Comparing the source frames before video compression, the room at 40% and the close view at 80% of Home matched on the return trip. At the chapter boundary the mean absolute difference was 0.001 on a 0–255 channel scale. Live lettering, the folio and the clock’s existing rotation tween can differ between directions.

## Review frames

The first three columns follow the opening through the room. Compare the hand over the cup with the incoming gesture in the last two columns. Coordinates are CSS pixels from the viewport’s top left. The common landmark is halfway across the page and halfway down the area below the masthead. The projected point in the scan is (2043, 1184). The point in the hand drawing is (335, 272).

| View and common landmark | 01.1 | 01.2 · 42% | 01.3 · 76% | 01.3 · 85.5% | 01.3 · 96% | 02.1 · 2% |
| --- | --- | --- | --- | --- | --- | --- |
| 1440 × 900 · (720, 499.5) | [Home](1440-home.jpg) | [Room](1440-room.jpg) | [Cup](1440-cup.jpg) | [Ink](1440-ink.jpg) | [Before](1440-cut.jpg) | [After](1440-hands.jpg) |
| 390 × 844 · (195, 458) | [Home](390-home.jpg) | [Room](390-room.jpg) | [Cup](390-cup.jpg) | [Ink](390-ink.jpg) | [Before](390-cut.jpg) | [After](390-hands.jpg) |
| 844 × 390 · (422, 235) | [Home](844-home.jpg) | [Room](844-room.jpg) | [Cup](844-cup.jpg) | [Ink](844-ink.jpg) | [Before](844-cut.jpg) | [After](844-hands.jpg) |

| View | 02.2 · 50% | 02.3 · 78% | 02.3 · 85.5% | Reduced motion at About |
| --- | --- | --- | --- | --- |
| 1440 × 900 | [Read](1440-read.jpg) | [Point](1440-point.jpg) | [Rings](1440-rings.jpg) | [Still](1440-still.jpg) |
| 390 × 844 | [Read](390-read.jpg) | [Point](390-point.jpg) | [Rings](390-rings.jpg) | [Still](390-still.jpg) |
| 844 × 390 | [Read](844-read.jpg) | [Point](844-point.jpg) | [Rings](844-rings.jpg) | [Still](844-still.jpg) |

The first pass exposed a duplicate cup during the dissolve. The new mask retains Socrates’ hand while the exposed wall turns into letters. The graphics tests sample the former rim position at 85.5%. The portrait layout holds both paragraphs below the hands. On the short landscape, the side-by-side reading view fits under the header. The original stills keep their natural scroll height. The last transition delays the incoming work history until the biography clears.

## Browser checks

The production build generated 13 pages. Astro reported zero errors, warnings or hints. All 64 cases passed on the final build across Chromium, Firefox and WebKit. A process interruption after 33 passes required a separate run of the remaining 31 cases. WebKit used the local WPE launcher.

Run the [build and Playwright commands](../../../README.md#preview-and-test). The [graphics tests](../../../tests/painting.chromium.spec.ts) compare composited pixels on [WebGPU](webgpu.jpg) and [forced WebGL 2](webgl2.jpg) at 1366 × 768. They also exercise direct About entry, both directions, jumps, native touch events in both mobile orientations, the paused and moving prints, keyboard navigation, rotation, simulated persisted page events, live motion changes, unavailable contexts, missing or late textures and WebGL context loss. The [portfolio suite](../../../tests/portfolio.spec.ts) includes no JavaScript, a missing scene module, wheel interruption, keyboard focus, history, links, draft labels and axe checks.

## Local measurements

Chromium 160.0.8195.19, SwiftShader via ANGLE Vulkan, forced WebGL 2, DPR 1. One fresh context per size on the local production build. The two smaller contexts emulate touch. Times in milliseconds from navigation start include first contentful paint (FCP), load end and insertion of the canvas after the first draw. Frame samples are 50 consecutive animation-frame intervals while seeking from 22% to 89% of Home and back. They measure browser scheduling, which can differ from the time it takes the GPU to present each image.

| Viewport | Buffer | FCP | Load | Canvas | Median | P95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1440 × 900 | 1440 × 801 | 244 | 74 | 461 | 16.7 | 166.7 |
| 390 × 844 | 390 × 772 | 40 | 64 | 411 | 16.7 | 16.8 |
| 844 × 390 | 844 × 310 | 44 | 71 | 450 | 16.7 | 16.8 |

The initial scripts total 159,658 bytes before compression, up from 155,927 in phase 2. The deferred Three.js module is 842,127 bytes and triggers Vite’s 500 kB warning. The complete WebP is 474,952 bytes, up from 125,704 for the 1,920 px study. The larger source preserves the available detail at the closest crop.

The high desktop P95 indicates long stalls on this software backend. Across two cycles of enabling and disabling reduced motion, the balance of WebGL create and delete calls returned to zero for textures, buffers and programs at every teardown. Each initialization returned to 5 textures, 12 buffers and 3 programs. This check covers the API objects in those categories. It cannot measure resident GPU memory.

These are software-rendered observations. Check frame pacing, touch latency, reconstruction edges and high-DPR detail on physical hardware before extending the path. Real WebGPU device loss remains untested.
