---
title: The Compass Mark
category: Interactive graphics
order: 3
year: 2026
role: Front-end engineering
tools: Astro, TypeScript, Canvas, GSAP
image: /images/compass-plate.webp
alt: A study of Socrates in paint and type, framed by the compass on this site.
summary: An interactive portfolio that turns fragments of classical paintings into moving type as you scroll.
sample: false
repo: https://github.com/lainx86/my-website
demo: /#home
docs: /colophon/
---
## Keeping the gesture intact

The most fragile part of this site is a patch of empty paper. If the two fingers in the [study of Michelangelo’s hands](/#about) touch, the gesture changes. The gap needs to survive a narrow phone screen, an enlarged display and a scroll in either direction.

I chose the paintings and the details to isolate, then worked with an AI coding assistant to build the rendering system and test it across browsers.

## Separate the parts that move

Astro builds the text and links as static HTML. Each hand is a separate transparent image with a canvas over it. ScrollTrigger moves the two hands towards a shared point. Inside each canvas a second process decides which parts still look like paint and which have dissolved into letters.

The renderer measures the ink coverage of a small alphabet and stores those letters in a strip of pixels. Each frame copies from that strip. [The rendering notes](/journal/rendering-renaissance-paintings-with-ascii/) walk through the sampling step.

## Spend the frame budget where it shows

A finer grid keeps the details of a face but increases the number of letters to draw. The page limits canvas resolution, pauses work outside the viewport and reserves the magnified view for the area under the pointer.

The original cutouts are also the fallback. With JavaScript disabled the hands are already in place and the text is still readable.

## Testing a moving picture

A test can find a canvas even when every pixel in it is transparent. The browser tests read pixels before and after scrolling, check the pause control and reverse the movement. A separate resize test catches [a blank portrait after an image swap](/journal/when-socrates-disappeared/).
