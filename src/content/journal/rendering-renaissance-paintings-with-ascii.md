---
title: Rendering Renaissance Paintings with ASCII
summary: How a browser measures the ink in a letter to turn a fresco into moving type.
category: Graphics
published: 2026-12-15T15:56:00Z
sample: false
---

Look closely at [the hands from Michelangelo’s fresco](/#about). The fingertips stay sharp. Follow either hand back toward the wrist and you’ll see the paint give way to letters.

I wanted to keep the small gap between the fingertips. A stray character there could change the gesture.

## Start with the empty space

Each hand has its own transparent cutout. The renderer draws a small copy on an offscreen canvas, with one pixel for each character it might print. It skips fully transparent pixels. That leaves a clean outline to work from, even in the space between two fingers.

The shape of a cell matters. A letter in IBM Plex Mono takes up more room vertically than horizontally. At five pixels wide, the renderer gives it eight pixels of height. A region measuring 100 by 80 pixels then holds 20 columns and 10 rows.

## Weigh the letters

Which leaves a darker mark at that size, an asterisk or a lowercase x?

I let the browser decide. It prints each candidate into a strip of cells called a glyph atlas. For each cell, the renderer adds up the alpha values of its pixels. A faint edge counts for less than a solid stroke. Sorting those sums gives a scale from bare paper to dense ink.

The image supplies the other half of the calculation. For each sample, the renderer estimates brightness from red, green and blue, giving green the greatest weight. A darker sample points farther along the scale. The renderer can then copy the chosen letter straight from the atlas.

## Let the paint give way

The hands face opposite directions, so the renderer measures distance from the left edge on one and from the right on the other. That puts both fingertips at the high end of the same scale.

On the close approach you see the cutouts at full detail. As the camera pulls back, the printed hands fade in. The wrists dissolve first. A narrow line of blue letters follows the boundary. Farther behind it, the letters spread out and grow faint.

The shadows under Socrates’ hand use the same alphabet. There, a Three.js material samples the strip directly. I leave a small clearing above the cup so a dark letter can’t close the gap just before the fingertips appear.

The grid and the alphabet stay put through all of this. Scroll position and time change which marks appear and where they land. That keeps the expensive work of sampling pixels and measuring letters out of the animation loop.
