# R1 · What the dividers measure

[Watch the cut forward and backward](ink.mp4) · [Storyboard](../../STORYBOARD.md#05-skills) · [Earlier Skills](../phase-4/skills.jpg) · [Earlier Journal](../phase-4/journal.jpg)

The two characters fit the same space. The browser measures how much of each cell the ink covers. Watch the left tip as the ruler turns. It makes the blue puncture that ends the word *Journal.*

| Pose | Scroll position | What to follow |
| --- | --- | --- |
| [1 · Shaft](01.jpg) | Skills 77.5% | The ellipse encloses a blue `x` on the column. |
| [2 · Width](02.jpg) | Skills 85.5% | Two small marks span one cell. The asterisk beside it has the same width. |
| [3 · Dividers](03.jpg) | Skills 90.5% | The right mark pivots around the left. Compare the tips with the [previous crop](../phase-4/skills90.jpg). |
| [4 · Impression](04.jpg) | Skills 95% | The full print puts the instrument back in the seated figure’s hand. |
| [5 · Coverage](05.jpg) | Journal 5% | The longer hatched line belongs to the glyph with greater ink coverage. The percentages depend on the font rasterizer. |
| [6 · Title](06.jpg) | Journal 13% | Follow the last letter back to the first. The puncture is now the period. |
| [Reading position](07.jpg) | Journal 25% | The HTML takes over. Compare the [earlier reading position](../phase-4/journal25.jpg). |

## Compact layouts

[Portrait at 390 × 844](compact-390.jpg) · [Landscape at 844 × 390](compact-844.jpg)

After scrolling back, the [portrait](reverse-390.jpg) and [landscape](reverse-844.jpg) captures match their respective starting frames byte for byte.

The smaller print keeps the divider tips, sampled characters and puncture together beside the title. The articles follow in normal page flow. Reduced motion uses this still treatment too.

## How to review

Open `/#skills` on a viewport at least 1000 × 680 with motion enabled. Scroll down past the three annotations, stop on each pose, then reverse. Visit `/#journal` to land directly on the articles. Tab into an article during the cut to check the return to the reading position.

The recording samples a local Chromium build at 1440 × 900. Each step moves the page by 1% of the viewport height. The 257 frames play at 24 fps, including both directions. This demonstrates the sequence at a fixed pace. It does not measure rendering speed or trackpad inertia.

The six Canvas 2D poses produced identical SHA-256 digests on the forward and reverse passes in Chromium. This comparison isolates the illustration from the live column lettering behind it. A second pass held the moving elements at full CSS opacity and jumped between poses out of order. All six digests matched. Releasing a delayed scan at Skills 90.5% restored the same engraved pose without another scroll. The [browser tests](../../../tests/portfolio.spec.ts) also sample the pivot, span, two ink lengths, title and final blue mark.

The first full run exposed a WebKit focus issue. Returning from Contact with Shift+Tab could leave the focused article partly outside the viewport. Restoring the reading position after native focus scrolling passed nine consecutive WebKit repetitions. Physical touch, trackpad pacing and hardware graphics remain unverified.
