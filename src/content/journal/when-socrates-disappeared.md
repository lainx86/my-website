---
title: When Socrates Disappeared
summary: A blank canvas, a responsive image, and two events that arrived in the wrong order.
category: Debugging
published: 2026-12-15T15:55:23Z
sample: false
---

Socrates looked fine on a phone. He looked fine on a desktop. The trick was to open [the homepage](/#home) at phone width and then widen the window. Sometimes the figure vanished.

That distinction changed the test I wanted to write. Taking a screenshot at each size would miss the journey between them.

## Two things change when a window grows

The frame around Socrates gets wider. A `ResizeObserver` watches that frame so the renderer can rebuild its grid of characters.

The browser can also pick a larger source image. The page offers three widths through `srcset` — 540, 840 and 1,424 pixels. Downloading the next one takes time.

Suppose the frame reaches its new width while the image is still loading. The resize handler checks `source.complete` and returns early. A moment later the image arrives. The frame already has the right dimensions, so the observer has no reason to call back.

## A second way to redraw

The fix in the renderer is one line.

`source.addEventListener('load', () => resize(true))`

The same function handles both events. The flag tells it to rebuild even if the canvas is already the right width. The pixels it samples may have changed underneath it.

## Testing for ink

An empty canvas can still have the right dimensions and pass a visibility check. So the Playwright test resizes a single page, waits for the image to decode at each step, then reads the canvas. It adds up the opacity of every fourth pixel.

That sum answers a narrow question. Did anything get painted? A misplaced hand or a distorted face could still pass. For this particular bug, though, a canvas full of transparent pixels tells the whole story.
