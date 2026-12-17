# Phase 5 · Raphael and Contact

[Implementation plan](../../IMPLEMENTATION_PLAN.md) · [Storyboard](../../STORYBOARD.md) · [Geometry and registration](../../ASSET_MANIFEST.md#hall-reconstruction)

## From the print to the period

The [entry sequence](entry.jpg) shows Journal at 91% and 97%, then Interlude at 0% and 6%. The [two-way comparison](reverse.jpg) shows the forward pass above the return to the same offsets. Read the lower row from right to left. Both passes use the production build at 1440 × 900 in Chromium with WebGL 2, DPR 1.

| Chapter | Full-size frames |
| --- | --- |
| 07.1 | [Registered print](0.jpg) and [complete scan](17.jpg) |
| 07.2 | [Side shift at 44%](44.jpg) and [central pair at 69%](69.jpg) |
| 07.3 | [Sky at 92%](92.jpg) and [point at 99%](99.jpg) |
| 08 | [Rising invitation at 32%](132.jpg), [approach at 51%](151.jpg), [finished composition](200.jpg) and [direct Contact](direct.jpg) |

The six columns in the two-way comparison are Interlude at 0%, 17%, 44%, 69% and 92%, then Contact at 32%. For each pair the mean absolute difference across the full JPEG frames was below 0.01 on a 0–255 channel scale. At this height Interlude measures 5,400 CSS pixels and Contact adds 1,350 pixels before the page releases.

[390 × 844 portrait](portrait.jpg) and [844 × 390 landscape](landscape.jpg) show the print, complete scan, ascent, pair, arch, point, invitation and links. These are resized browser views. On the short screen scroll farther to reach the footer.

## Checks and limits

The [graphics suite](../../../tests/painting.chromium.spec.ts) exercises [WebGPU](raphael-webgpu.jpg) and [forced WebGL 2](raphael-webgl2.jpg) at 1366 × 768 with Chromium SwiftShader. Both backends produced visible pixels and reproduced the central crop on reversal. The tests check print alignment within two CSS pixels and the point against the rendered period within one. A separate check compares the seated writer with the source crop. In an earlier pass the floor covered his boots. Both foreground shapes now draw after the floor.

The tests also exercise native touch events in Chromium emulation, resizing, keyboard focus, direct navigation, live reduced motion, a missing fresco and forced WebGL context loss. The [portfolio suite](../../../tests/portfolio.spec.ts) covers copy, credits, résumé, Back to top, the legacy work link, accessibility and the site without JavaScript. Clipboard writes use a test double. GitHub and the email address were checked as links. No email was sent.

The full scan adds a deferred 2,787,038-byte WebP. The shared Three.js file still exceeds Vite’s chunk warning threshold. These captures establish composition and reversibility. Physical GPU performance, high-density screens, real phones, trackpad pacing and WebGPU device loss remain unverified.
