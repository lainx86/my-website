# Phase 2 · The opening compass

[Implementation plan](../../IMPLEMENTATION_PLAN.md) · [Interim timing](../../STORYBOARD.md) · [Technical notes](../../TECHNICAL_ARCHITECTURE.md#the-opening-compass)

At 30% of Home’s measured height, the camera has pulled back far enough to see the room. The next movement follows the gap above the cup. All three captures below use the same 1,366 × 768 viewport and scroll offset. The still composition preserves the original lettering and figures.

| WebGPU | WebGL 2 | Reduced motion |
| --- | --- | --- |
| ![Painted room on WebGPU](webgpu.jpg) | ![Painted room on WebGL 2](webgl2.jpg) | ![Original figures with motion reduced](static.jpg) |

## Registration

Open the [landmark plot](landmarks.html) locally to see the reference points overlaid on both chapters. The first three columns of images were captured at commit `27af27e`. The last shows the new camera at 30% on WebGL 2.

| CSS viewport | Home | About | Contact | Camera |
| --- | --- | --- | --- | --- |
| 1440 × 900 | [Home](before-1440-home.jpg) | [About](before-1440-about.jpg) | [Contact](before-1440-contact.jpg) | [Room](camera-1440.jpg) |
| 390 × 844 | [Home](before-390-home.jpg) | [About](before-390-about.jpg) | [Contact](before-390-contact.jpg) | [Room](camera-390.jpg) |
| 844 × 390 | [Home](before-844-home.jpg) | [About](before-844-about.jpg) | [Contact](before-844-contact.jpg) | [Room](camera-844.jpg) |

Approximate coordinates in CSS pixels from each viewport’s top left. Home was measured after the introduction. About and Contact were reached by hash. The six rounded positions matched before and after in each size.

| Width | Cup rim | Socrates’ fingertip | Compass point A | Adam | Creator | Focus center |
| --- | --- | --- | --- | --- | --- | --- |
| 1440 | 818, 357 | 770, 358 | 992, 174 | 385, 441 | 394, 431 | 390, 434 |
| 390 | 106, 530 | 81, 530 | 195, 436 | 178, 223 | 198, 218 | 188, 219 |
| 844 | 506, 191 | 485, 192 | 581, 112 | 391, 310 | 430, 301 | 410, 303 |

The four artwork estimates use fractions of each rendered image rectangle. The rim uses (0.80, 0.333), Socrates (0.20, 0.344), Adam (0.982, 0.588) and the Creator (0.012, 0.54). The last two targets use the centers of the SVG needle and focus ring. The eventual cut needs a shared projected point between moving hands. These positions record where the artwork rests.

## Loading and input

One local sample per build in Chromium 160.0.8195.19 at 1440 × 900, DPR 1, fresh browser contexts and no network throttling. The [before](before.json) and [after](after.json) records also include both touch sizes. The metrics array gives load end and first contentful paint in milliseconds, root classes, backend and decoded script sizes. The wheel array gives first and last scroll events as elapsed milliseconds and scroll position, followed by the event count.

| Measurement | Baseline | Phase 2 |
| --- | --- | --- |
| Initial JavaScript, decoded | 152,326 B | 155,927 B |
| Deferred scene module | — | 813,649 B |
| Deferred WebP | — | 125,704 B |
| Load end / first contentful paint | 248 / 204 ms | 142 / 76 ms |
| First movement after one 250 px wheel event | 38 px at 21 ms | 40 px at 22 ms |
| Final position | 250 px at 662 ms | 250 px at 649 ms |

The initial increase is 3,601 bytes. Vite flags the separate Three.js module above 500 kB. Local gzip compression gives about 215 KiB. The load event precedes the deferred work, so these samples cannot establish a speed improvement or measure readiness of the first GPU frame.

## Verification and limits

- Astro check reported zero errors, warnings and hints. The production build generated 13 pages. All 58 Playwright cases passed across Chromium, Firefox and WebKit, including the missing module, reading-page isolation, keyboard, touch navigation, no JavaScript, reduced motion and automated accessibility checks.
- The [graphics tests](../../../tests/painting.chromium.spec.ts) ran on Chromium with SwiftShader. Both backends produced visible pixels. The ink at 19% and the close view at 44% differed from the room at 30%. Returning to 30% reproduced the sampled detail. Ordinary headless Chromium selected WebGL 2 when it found no WebGPU adapter.
- Both paths handled resizing, switching motion preferences and simulated persisted page events. Forced WebGL context loss and unavailable graphics contexts restored the original prints. The separate Chromium history check returned from a project twice at the same 270 px offset with one WebGL 2 canvas. Direct Contact entry mounted none. A failed texture and a texture arriving after motion was disabled both left the canvas absent.
- Chromium touch emulation moved from 0 to 226 px in portrait and 0 to 96 px in landscape. Reverse swipes returned to 0 and restored the opening. Physical GPUs, mobile hardware, actual WebGPU device loss and sustained frame rates remain unverified.

## Before building the room

The short landscape viewport crops the upper painting behind the masthead during the move. Keep the hand and cup clear as the room expands. The 392 × 348 cup cutout and the 670 × 460 and 730 × 460 hands suit their current placement. A 1,440 CSS pixel close-up would enlarge each source considerably even at DPR 1. Revisit the original scans and separate the foreground robe, cup and arm. Prepare the concealed wall, bed and fabric before introducing parallax. See the [asset queue](../../ASSET_MANIFEST.md#preparation-queue).
