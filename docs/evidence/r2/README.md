# R2 · From clockwork to a printed sheet

[Watch the clock feed the paper](projects.mp4) · [Watch the frame become a column drawing](skills.mp4) · [Storyboard](../../STORYBOARD.md#03-experience)

## Two cuts, one frame

The registration mark belongs to the sheet. The project inside it can change. Both clips show the same scroll interval forward and backward in the local Chromium build at 1440 × 900.

| Moment | Watch for |
| --- | --- |
| [Clock train](train.jpg) → [First contact](feed.jpg) | The smaller wheel on the right meets the notched edge. At 84% of Experience the blue dot is four teeth below the index. |
| [Paper moving](advance.jpg) → [Registration](register.jpg) | The wheel turns 60° and stops. The dot and the index meet at approximately (1052, 414) in this capture. Compare [the reverse pass](register-reverse.jpg). |
| [Reading position](reading.jpg) | The paper opens into a linked 4∶3 cover. Relay’s optional atlas fits inside the frame. |
| [Last viewport of Projects](plate.jpg) → [Ticks](ticks.jpg) | The frame narrows as its center marks approach the column axis. The ticks below the image extend toward the shaft. |
| [Aligned](align.jpg) → [Guides](guides.jpg) → [Stone](stone.jpg) | The frame and shaft share a width of 261 px and a center at x = 720 px. The lines meet the flutes, then withdraw. Compare [the reverse pass](align-reverse.jpg). |

## Try a different project

Enter through `/#work` or `/#projects`, choose Strata by pointer or keyboard, scroll down to Skills and come back through Projects to Experience. Compare the [Strata exit](strata.jpg) and [Strata entrance in reverse](strata-feed.jpg) with the default frames. The marks land at the same coordinates.

The [selection tests](../../../tests/selection.spec.ts) modify the built page before the homepage script runs. They rotate the order, substitute three unrelated covers, test an unavailable image, delay a cover across selection changes and check one entry and an empty collection. The [portfolio tests](../../../tests/portfolio.spec.ts) measure the actual rotation, distance to the index, alignment with the shaft, keyboard choice and history.

## Shorter layouts

| Viewport | At Projects | Back from Skills |
| --- | --- | --- |
| 390 × 844 | [Portrait](390-forward.jpg) | [Return](390-reverse.jpg) |
| 844 × 390 | [Landscape](844-forward.jpg) | [Return](844-reverse.jpg) |

The compact layouts keep every cover and summary in document order. The two captures for each size matched byte for byte. The desktop guides were hidden throughout these compact checks.

## Verification limits

The clips sample two percent of the viewport height per frame at 24 fps. In a separate reverse pass, the moving frame and wheel elements were held at full CSS opacity. The measured frame, dot, index and axis positions matched the ten forward checkpoints to the nearest CSS pixel. The live ASCII on the column can continue changing while the viewer pauses.

Astro check found no errors, warnings or hints. The production build generated 13 pages with the existing Vite chunk-size warning. All 114 Playwright cases passed across Chromium, Firefox and WebKit. R2 uses HTML and SVG with the existing GSAP driver. The optional lettering uses Canvas 2D. Chromium also exercised the two rooms on WebGPU and WebGL 2 through SwiftShader. Physical trackpad pacing, hardware GPU performance and interpretation by a first-time viewer remain open.
