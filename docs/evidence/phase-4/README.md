# Phase 4 · Experience to Journal

Local production build on `27af27e` with the opening prototype in the working tree. [Implementation plan](../../IMPLEMENTATION_PLAN.md) · [Storyboard](../../STORYBOARD.md) · [Sources](../../ASSET_MANIFEST.md)

## Matched frames

The upper row moves forward. The lower row returns to the same offsets, arranged in matching columns. Each percentage measures from the top of the chapter to the top of the next one. Idle lettering can vary. The pictures are Chromium viewport captures at 1440 × 900.

| Chapter | Paired review | Full-size examples |
| --- | --- | --- |
| 03 · 400 svh | [12%, 62%, 86%, 97%](experience.jpg) | [First contribution](experience32.jpg) and [orbit](experience93.jpg) |
| 04 · 750 svh | [16%, 43%, 66%, 67%, 81%, 90%](projects.jpg) | [Delivery record](projects32.jpg), [schema comparison](projects55.jpg) and [robe cell](projects72.jpg) |
| 05 · 350 svh | [18%, 50%, 83%, 98%](skills.jpg) | [Separated column](skills50.jpg) and [dividers](skills90.jpg) |
| 06 · 200 svh | [0%, 10%, 75%, 93%](journal.jpg) | [Reading hold](journal25.jpg) and [hall at the page foot](journal90.jpg) |

The middle four chapters occupy 15,300 CSS pixels at this height. A visit to Experience can skip the opening camera. The measurements use the live section tops so the same chapter fractions apply after the opening loads.

## Other layouts

Each sheet shows Experience and Projects above Skills and Journal. [1000 × 680](layout-1000.jpg) uses the desktop reading holds. [390 × 844](layout-390.jpg) and [844 × 390](layout-844.jpg) use emulated touch and document flow. The smaller captures show the first viewport of each section.

## Verification

- Astro checked 51 files without diagnostics and generated 13 pages. Vite still warns about the size of the separate David and Three.js chunk.
- All 79 Playwright cases passed on the final production build using Chromium, Firefox and WebKit. After the first process stopped at 54 passing cases, the remaining 25 ran against the same build. Matching both result sets to the test list confirmed 79 distinct passes. WebKit used the local WPE launcher via `WEBKIT_PATH`.
- The [browser suite](../../../tests/portfolio.spec.ts) exercises masthead links, the legacy `#work` anchor, scroll selection, focus, pointer, Back, both article links, motion changes, resizing, touch, no scripts and accessibility. The one-study case reduces the rendered collection before modules run. The live collection still has three projects.
- The [graphics tests](../../../tests/painting.chromium.spec.ts) exercise WebGPU and forced WebGL 2 with Chromium software rendering. Chapters 03–06 use SVG, DOM and Canvas 2D in Chromium, Firefox and WebKit. The opening is optional for this sequence.
- Repeated forward and reverse inspection caught early labels on the first pass through Skills. The labels now share an explicit initial state. The margin test compares the scaled tip with the top of the page line within three CSS pixels. The Journal check compares the first article’s bounding box at 25% and 74%.

The desktop direct links skip the long entrance movements. Shorter layouts retain the work in reading order. Hardware graphics, physical phones and trackpad pacing remain unverified. The existing closing study follows the miniature until the full Raphael transition in Phase 5.
