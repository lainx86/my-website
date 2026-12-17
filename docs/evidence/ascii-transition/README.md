# The cup and the fingertips · 01.3 → 02.1

[Watch the transition](gesture.mp4) · [Desktop](desktop.jpg) · [Portrait](portrait.jpg) · [Landscape](landscape.jpg)

Letters leave the cup and its bearer below the gap and Socrates’ hand above it. They move in two arcs and settle into the shapes of Adam’s hand and the Creator’s. A band of blue type travels back along the fingers as the original colour appears. Reversing the scroll returns the same letters along the same paths.

The clip samples the built site in Chromium with SwiftShader WebGL 2 at 1080 × 676 and DPR 1. It advances by half a percentage point per frame from 77% of Home to 25% of About. The 97 captures play at 20 fps with a short hold at the end. This is a scroll study. Live frame pacing depends on the device and input.

The sheets show Home at 85.5%, 90%, 92.5% and 100% (98% on the two compact screens), then About at 4% and 8%. The phone and landscape captures use touch emulation at 390 × 844 and 844 × 390. The [earlier Phase 3 comparison](../phase-3/README.md) documents the previous dissolve.

The [graphics tests](../../../tests/painting.chromium.spec.ts) read the alpha channel of the moving letter layer. At 92.2% and 99.5% of Home they check the clear centre, compare the two arrangements and verify the same arrangement on return. At 99.5% the room and painted cutouts are both hidden. Pausing ASCII switches to the cutouts and resuming restores the letter layer. The three review sizes also check the gap at 2% of About. Reduced motion removes the layer and the extended scroll.

Astro checked 55 files without diagnostics. The production build produced 13 pages and retained the shared Three.js chunk warning. Playwright passed 40 Chromium, 25 Firefox and 25 WebKit cases. The Chromium run received SIGTERM after 36 passes and the last four ran separately. Both WebGPU and forced WebGL 2 exercised the letter transfer in Chromium on SwiftShader. Physical GPU frame pacing and phone input remain unverified.
