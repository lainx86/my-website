# The conversation · 06.3–08.2

[Watch the binary transition forward and backward](binary.mp4) · [Portrait](binary-390.jpg) · [Landscape](binary-844.jpg)

In the latest 07.3 pass, digits emerge from the same pigment that leaves the fresco. The two mobile strips show 86%, 90% and 94% of Interlude. The digits clear when the heading starts. Only the blue point follows the curve. Check the [clear edges at 1910 × 953](contact-wide.jpg). The original sequence below shows the earlier version with ink trails.

## Earlier version

[Watch Journal through Contact](conversation.mp4) · [Storyboard](../../STORYBOARD.md) · [Study sheets](../../cinematic/After-R4.pdf)

The essay leads to Socrates counting on his fingers. Pull back to see the room, then approach Plato and Aristotle. As the plaster gives way to paper, follow the two gestures to the words of the invitation. The point on the blue stroke becomes the last period.

The clip contains 273 browser captures at 1,152 × 720, encoded at 24 fps with a short hold at the end. Scroll offsets are scripted to show the pauses. This sets a viewing pace for review. The site itself follows the reader’s scroll. The clip gives no measurement of runtime frame rate.

## Check the return

Read the top row from left to right, then the bottom row from right to left. Each column pairs the same scroll position. These captures used the local production build in Chromium with WebGL 2 via SwiftShader. The clip and grids precede a CSS fix that hides the inactive pen canvas on the short Contact layout.

| Viewport | From the name to the room | From colour to hatching | From the hands to the words |
| --- | --- | --- | --- |
| 1440 × 900 | [Entrance](1440-entrance.jpg) | [Speakers](1440-voices.jpg) | [Invitation](1440-invitation.jpg) |
| 390 × 844 | [Entrance](390-entrance.jpg) | [Speakers](390-voices.jpg) | [Invitation](390-invitation.jpg) |
| 844 × 390 | [Entrance](844-entrance.jpg) | [Speakers](844-voices.jpg) | [Invitation](844-invitation.jpg) |

- Entrance starts at Journal 89% on desktop or 55% on compact screens, then Interlude 0%, 7%, 16% and 44%.
- Speakers covers Interlude 69%, 83%, 90%, 92% and 94%.
- Invitation covers Interlude 96% and 98%, then Contact 0%, 30% and 42%. The video continues through the period handoff at 54% and the return of the links.

The [browser checks](../../../tests/painting.chromium.spec.ts) cover registration against the source scan, both rendering backends, the alternate last article, delayed loading, native touch, resizing, focus, direct entry and reversal. [Navigation tests](../../../tests/portfolio.spec.ts) cover keyboard, reduced motion, fallback and credits. Physical GPU, phone and trackpad pacing still need review.

## Reading routes and verification

[Desktop](1440-still.jpg) · [Portrait](390-still.jpg) · [Landscape](844-still.jpg). Each strip shows Journal, Interlude and Contact with reduced motion, followed by a fresh direct visit to Contact with motion enabled. These checks ran on the final build. The three printed studies remain visible and a direct visit needs neither painted room.

The initial run exposed a global canvas display rule overriding the hidden pen on return to Home and displacing the credits panel on short screens. The scoped hidden rule fixed both. Astro check reported no errors, warnings or hints in 65 files. The production build generated 13 pages with the existing Vite chunk size warning. Of 125 Playwright cases, 119 passed in the final two-worker run. The six Chromium timeouts all passed with one worker and unchanged assertions. Chromium ran the room on both WebGPU and WebGL 2 via SwiftShader. Firefox and WebKit covered the page, links and input. Hardware pacing remains unverified.
