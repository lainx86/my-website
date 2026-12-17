# From the fingertips to the delivery log · 02.3–04.1

[Watch the transition](hands.mp4) · [Staging](../../STORYBOARD.md) · [Early sketches](../../cinematic/After-R4.pdf)

Follow the blue point. The ink in Adam’s wrist supplies the shop. The other hand supplies the warehouse. The point waits in the gap and meets the parcel where the first delivery stopped. Follow the loop to the warehouse, then the correction on the draft. The proof becomes the cover of the current project.

## Read the return

Read the upper strip from left to right and the lower strip from right to left. Each column shows the same scroll position in both directions.

- At 1440 × 900 follow [the hand prints](1440-hands.jpg), [the parcel and the retry](1440-delivery.jpg) and [the proof and cover](1440-proof.jpg).
- At [390 × 844](390-roles.jpg) and [844 × 390](844-roles.jpg) the illustrations follow their own roles. Short screens can require additional scrolling to read the entire proof.
- The video uses 249 Chromium captures at 1152 × 720 with a scripted scroll and a short hold on the cover. Playback at 24 fps illustrates the sequence. It does not measure interactive performance.

The captures used WebGL 2 via SwiftShader for the opening room, Canvas 2D for the ink, and inline SVG for both drawings. The [handoff tests](../../../tests/engagement.chromium.spec.ts) check the registration in both directions and the [navigation tests](../../../tests/portfolio.spec.ts) check the cover, keyboard and reduced motion. The role descriptions remain samples. Review both illustrations when replacing them. Physical phone, GPU and trackpad checks remain open.

In the final portrait pair the Relay cover below the proof is still opening on the first capture. Its existing compact animation runs after entry. The draft, proof and correction above it stay aligned. The paired captures use a 120 ms pause at each stop.
