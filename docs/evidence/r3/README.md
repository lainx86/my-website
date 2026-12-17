# R3 · From the margin to the floor

[Watch the crossing and return](threshold.mp4) · [Earlier entry](../phase-5/entry.jpg) · [Scene timings](../../STORYBOARD.md)

In the earlier entry the blue line meets the arch. Follow that line down into the print. It now reaches the point between Plato and Aristotle. Two lines run out onto the paper, where the right tile meets them. The expanding floor then meets the stone before the camera advances.

## Desktop

| At 1440 × 900 | What to inspect |
| --- | --- |
| [Margin](margin.jpg) → [Guides](guides.jpg) | The Journal titles clear the page. The vertical reaches the shared center and the two floor lines extend below the image. |
| [Last print](paper.jpg) → [First canvas](canvas.jpg) | Compare the edge of the arch and the tile. The fitted image starts at (84, 279) and measures 392 × 273 CSS pixels on both sides, rounded to the nearest pixel. |
| [With full opacity](opaque.jpg) | The miniature, construction, Interlude and hall canvas were set to full opacity for this frame. The tile still crosses the edge. |
| [Floor approaching](joint.jpg) → [Full view](hall.jpg) | The floor catches up with the edge of the tile. The guides retract before the first camera move. |
| [Return to the joint](joint-reverse.jpg) → [Return to the print](paper-reverse.jpg) | At the same scroll positions the fitted rectangles match the outward journey. The joint frames are byte-identical. |

## Compact layouts

These screens keep the articles in normal flow. The drawing starts inside Interlude. Each pair shows the projection 32 vh into that chapter, before and after visiting the full view.

| Touch viewport | Caption | Outward | Full view | Return |
| --- | --- | --- | --- | --- |
| 390 × 844 | [Print](390-caption.jpg) | [Stone](390-forward.jpg) | [Hall](390-hall.jpg) | [Stone](390-reverse.jpg) |
| 844 × 390 | [Print](844-caption.jpg) | [Stone](844-forward.jpg) | [Hall](844-hall.jpg) | [Stone](844-reverse.jpg) |

## Method

Chromium rendered the frames using WebGL 2 through SwiftShader. The movie samples 202 browser frames in scroll order, from 48 vh before Interlude to 102 vh inside it and back, at 1.5 vh per step. The 24 fps encode illustrates the movement. It cannot measure live rendering speed or the feel of a physical trackpad.

The [browser checks](../../../tests/painting.chromium.spec.ts) project the front corner through its CSS matrix, compare it to the right guide, and test the handoff to the camera. One check delays the large scan until 24 vh into Interlude. The position of the page, the width and top of the image, the vanishing point and the tile extension each stay within one CSS pixel when the scan replaces the miniature.

## Navigation and fallback

At 390 × 844, native touch events dispatched in Chromium moved the page 69 pixels in each direction during the crossing. Direct Interlude entry reached 20% of the room. When the hall module was blocked, the [printed study](study.jpg) stayed visible. Changing the motion preference at the instant of following the Contact link initially restored the previous chapter. The layout handler now gives a new hash priority. Direct entry and three changes of timing all ended on folio 08 with the email in view.

The wider regression run also found that entering through the legacy Work link could show the destination in Relay before the packet arrived. The [archive timeline](../../../src/scripts/motion/archive.ts) now sets its starting pose before the first seek. The existing scroll test exercises the same position on the way back.

## Verification record

Astro check reported zero errors, warnings and hints. The production build generated 13 pages with the existing Vite chunk-size warning. Chromium exercised WebGPU and WebGL 2 via SwiftShader. Firefox and WebKit ran the layout and navigation checks.

The 117-case run after the Relay correction had 115 first-pass successes, a masthead retry and an About rotation timeout. Both affected cases passed in isolation. After the Contact correction, all 37 relevant cases passed across the three browsers, including one retry when the compact test read the sheet before the camera had resized. That test now waits for the resized buffer and the visible print. All four R3 cases then passed twice in succession without retries. A physical GPU, trackpad and touchscreen remain unverified.
