# 04 · Selected works

[Watch the book turn](selected-works.mp4) through the current three studies. The preview samples 181 frames from 11% to 81.2% of Projects at 1440 × 900. The timeline on the site follows scroll in both directions.

- [First spread](relay.jpg) shows the event delivery study.
- [Turning leaf](turn.jpg) shows the outgoing plate crossing the spine.
- [Phone](phone.jpg) shows the single-page layout at 390 × 844.

## Editing the selection

Add a Markdown file to [the work collection](../../../src/content/work/) and give it a numeric `order`. Each selected file adds a spread. To keep a study accessible through its URL and the projects archive while omitting it from the book, add `selected: false` to the front matter. The résumé has its own limit. See the [editing guide](../../../README.md#replacing-the-draft-content).

## Checks

Astro checked 68 files and built 13 pages. A separate build with six work files produced five selected spreads, 1,250 svh of desktop travel and six archive entries. The sixth entry opted out and retained its case study. Only the original three entries are in the repository.

Twenty Chromium checks passed on the production build. They included the [selection fixtures](../../../tests/selection.spec.ts), direct links, history, keyboard, touch emulation, rotation, motion changes, an unavailable cover, JavaScript disabled, automated accessibility checks and the two registration transitions. The forward and reverse screenshots at 32% matched byte for byte on desktop.

The desktop leaf uses Three.js geometry and a perspective camera with Canvas 2D drawing. The narrower layout uses a CSS hinge when the tallest page fits. The remaining layouts keep the entries in document order. The preview records scroll positions and cannot establish a device frame rate. Physical phones, Firefox and WebKit have not been checked for this change.
