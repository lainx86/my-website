# The Compass Mark · Technical architecture

**Baseline** · The homepage at commit `27af27e` uses Astro, TypeScript, SVG, Canvas 2D, GSAP and Lenis. Phase 2 added Three.js 0.187.0 for the opening compass. Phase 3 extends the camera through the Home and About transition. Phase 5 shares that camera with the hall. The [package manifest](../package.json) and [lockfile](../package-lock.json) describe installed versions. The [implementation plan](IMPLEMENTATION_PLAN.md) tracks what has been built.

## What runs today

| Responsibility | Entry points | Behavior to preserve |
| --- | --- | --- |
| Static pages | [Page.astro](../src/layouts/Page.astro), [index.astro](../src/pages/index.astro) | Astro renders the eight homepage sections and ordinary links. The layout initializes independent scrolling on secondary pages. |
| Editorial data | [profile.ts](../src/profile.ts), [content.config.ts](../src/content.config.ts), [collections](../src/content/) | Identity, example roles, work and journal entries feed multiple pages. Sample flags affect labels and indexing. |
| Input | [scroll.ts](../src/scripts/scroll.ts), [global.css](../src/styles/global.css) | Lenis uses a fine pointer and no motion reduction, with lerp 0.16 and touch synchronization disabled. Keyboard, pointer, click, history and hash events can interrupt wheel inertia. |
| Homepage timing | [home.ts](../src/scripts/home.ts) | The GSAP ticker advances Lenis in milliseconds before timeline rendering. Lenis scroll events update ScrollTrigger. ScrollTrigger measures the chapter boundaries on refresh and updates the folio and navigation. |
| Illustrations | [print.ts](../src/scripts/ascii/print.ts), [renderer.ts](../src/scripts/ascii/renderer.ts) | Transparent source images remain available while fonts and images load. The renderer samples tone and alpha, measures glyph coverage and draws on local canvases. Visibility, resizing, pause and reduced motion affect drawing. |
| Section motion | [folio.ts](../src/scripts/motion/folio.ts), [mechanism.ts](../src/scripts/motion/mechanism.ts), [archive.ts](../src/scripts/motion/archive.ts), [closing.ts](../src/scripts/motion/closing.ts) | Current GSAP animations cover the opening, hands, annotations, gears, project selection, Raphael and closing mark. The [column and Journal](../src/scripts/motion/diagram.ts) share the ink study. |
| Nested scrolling | [Header.astro](../src/components/ui/Header.astro), [Contact.astro](../src/components/sections/Contact.astro) | The open menu and image credits use `data-lenis-prevent`. The browser scrolls these regions independently. |

### The middle chapters

With JavaScript, motion enabled and at least 1000 × 680 CSS pixels, Experience, Projects, Skills and Journal measure 400, 380, 350 and 140 svh for three projects, excluding the binding spacer. Sticky stages release into the next chapter. Desktop hash navigation jumps directly to the reading positions. The existing Lenis driver still handles wheel input. When the breakpoint or motion preference changes, the last reading chapter is restored after layout. Reduced motion uses ordinary document flow. Compact screens can turn one project page at a time when the tallest entry fits.

- [Experience](../src/components/sections/Experience.astro) pairs the two sample contributions with Vermeer’s *View of Delft* and *A Lady Writing*. On compact screens each painting follows the corresponding text.
- [Projects](../src/components/sections/Work.astro) selects all work entries except those with `selected: false`. Each has a linked HTML spread in ascending order. [Archive motion](../src/scripts/motion/archive.ts) allocates 100 svh plus 140 svh per page turn on wide screens with at least two entries. A turn straddles each boundary by 40 svh on either side. Each numbered link selects a spread on focus or pointer movement. Wheel, touch or keyboard travel resumes scroll control. History retains the project ID for Back. One entry has no extra hold. Both anchors remain at Skills when the selection is empty.
- The [book renderer](../src/scripts/scene/book.ts) loads near the section. A Three.js perspective camera projects a cylindrical leaf divided into 144 strips. The bend integrates unit tangents from the spine, keeping the physical width fixed. A Canvas 2D layer draws the old cover on positive spans and the next text on reversed spans. It uses the browser’s line breaks and the unmarked cover. Native HTML handles settled pages and links. A failed module load leaves the HTML spreads selectable. The book opens no GPU context. On narrow screens a CSS hinge follows the same scroll driver over 110 svh per turn when every entry fits. Otherwise the pages stack.
- [Skills](../src/components/sections/Skills.astro) separates the three prints around the shaft. The [ink study](../src/scripts/motion/ink.ts) tracks the ellipse into the [Journal](../src/components/sections/Journal.astro) heading. Article positions stay fixed from 40 through 96 svh. Keyboard focus from outside that range restores the reading position, including Shift+Tab from Contact. In the 3D sequence the next folio starts when the miniature hands the image to the canvas.
- The middle illustrations use SVG, HTML and Canvas 2D. They work independently of the opening GPU import. The lettering study decodes near the project list and repaints only when magnification changes. GSAP releases timelines on media changes. Abort signals remove listeners and discard pending grid work.

### The hand prints and the delivery mark

[Painting](../src/scripts/motion/painting.ts) passes the hand cutouts and the [harbour](../src/components/ui/Mechanism.astro) to the [etching layer](../src/scripts/motion/etching.ts). It samples the transparent hands and the dark edges of the Delft waterfront in column order. The shared ticker draws the moving strokes on a temporary Canvas 2D sheet. Failed sampling leaves the original prints available.

The [delivery mark](../src/scripts/motion/mechanism.ts) picks up the pivot above the harbour. The two 720 × 600 views share a grid position on wide screens with motion enabled. A circular clip opens from the pen at (183, 425). The correction ends at (374, 429), the midpoint of the left edge of the 320 × 240 project register. Compact layouts use separate ScrollTriggers. The [registration tests](../tests/engagement.chromium.spec.ts) check the retry and the return.

### The project frame

The [press](../src/scripts/motion/press.ts) measures the proof and the active plate slot in viewport coordinates. The linked frame starts at the proof’s left midpoint with matching scale. The cover opens within that sheet before the frame expands.

The [binding trigger](../src/scripts/motion/binding.ts) runs from the moment the spacer below Projects meets the viewport bottom until Skills reaches the top. It holds the last spread in place and loads the [passage](../src/scripts/scene/binding.ts) near the viewport. Three.js projects turning sheets through the book camera onto Canvas 2D. The seam, fragments and sampled column share one scroll position, so reversing needs no playback state. Pausing ASCII leaves paper fragments. The real Skills stage moves under the assembled characters for the handoff. Leaving the range releases both sections. Reduced motion, stacked layouts and an empty selection omit the spacer.

Each spread uses the same static [cover](../src/components/ui/Cover.astro) as the project page. The book turns the whole printed leaf. Project IDs only identify entries and links. A failed image request uses the project title on paper. The ordinary HTML link, summary, category, date, sample flag and tools still come from the active entry. See the [replacement tests](../tests/selection.spec.ts) and [captures](evidence/r2/README.md).

### The ink study

One ScrollTrigger spans Skills 76% through Journal 20%. The [Canvas 2D layer](../src/scripts/motion/ink.ts) samples the shaft into a frozen grid, registers two marks against the original divider coordinates and clips the print along parallel strokes. Each frame follows the current chapter position. Resizing within the desktop layout restores that position against the new chapter heights. The canvas returns to one pixel and releases its samples outside the cut.

[Impressions](../src/scripts/ascii/impressions.ts) reads the same glyph atlas as the [live lettering](../src/scripts/ascii/renderer.ts). Sum each glyph’s alpha values, divide by the maximum coverage of a 10 × 16 cell for the percentage, then normalize both hatched lengths to the greater sum. The large heading supplies diagonal runs of printed pixels. Its final scale, period and baseline come from the HTML heading. The canvas is decorative and the article links stay keyboard accessible.

When the scan is late or missing, two drawn legs keep the tips in place. Pausing ASCII leaves the samples still and switches directly to solid type. Compact screens and reduced motion show a fixed detail. [Inspect the rendered sequence](evidence/r1/README.md).

### The opening compass

[Hero.astro](../src/components/sections/Hero.astro) supplies the painting URL. [painting.ts](../src/scripts/motion/painting.ts) waits for page load and intersection with the opening before importing the scene and decoding the WebP. The original [folio motion](../src/scripts/motion/folio.ts) runs until the camera is ready. The controller reverts those tweens before measuring the compass. Only a successful draw enables the extended chapter heights. Direct Contact can skip the scene entirely.

[room.ts](../src/scripts/scene/room.ts) projects the scan onto the upright wall, bed and sloped floor and traces the bearer in source pixels. [david.ts](../src/scripts/scene/david.ts) owns two meshes, their materials, the shared map, a feathered matte and a lettering atlas. A 36° perspective camera uses an off-axis view to move from the compass to the air above the rim at (2043, 1184). The TSL material uses the same measured alphabet as the 2D prints. The buffer is capped at 1.5 device pixels per CSS pixel and 1,440 pixels on its longest side. The canvas reports its actual backend in `data-backend`.

Two ScrollTriggers measure the sections from top to top of the next chapter. The homepage ticker samples both intervals against the same native scroll offset. It skips drawing when the aperture is fully transparent. The circular window becomes the full area below the header. [About](../src/components/sections/About.astro) uses the same center for the incoming hands. The study stays in the DOM for text selection, live printing and native navigation. A negative scroll margin places `#about` in the reading hold. The CSS point follows the gap to the delivery study. See [staging and timing](STORYBOARD.md) and the [prototype record](evidence/phase-3/README.md).

At the [01.3 → 02.1 cut](evidence/ascii-transition/README.md), [gesture.ts](../src/scripts/ascii/gesture.ts) reads the room’s two mask channels and samples the transparent hand images once. It pairs source and destination points in column order. The room supplies the perspective and cup displacement at release. A Canvas 2D layer in the existing hand drawing uses the same measured alphabet as the shader. Each letter’s arc, colour and density follow scroll and its target cell. The centre stays clear. An opposing pair of CSS masks reveals the painted hands in step with the last blue letters. The controller reuses the homepage ticker, hides the layer outside the cut and removes it at teardown. A paused ASCII control or unavailable hand samples retain the earlier transition. The normal illustrated fallback remains independent of the scene.

ResizeObserver measures the frame, viewport and reading layout. During the opening a height change preserves the fraction of the two chapters already traversed. A persisted page hide saves the opening offset for the next successful frame. The controller removes its ticker callback, observers and scene resources on teardown and discards late results. Removing extended travel repositions the reader after GSAP restores scroll during a media change. The original prints remain available on failure or reduced motion.

### Raphael and Contact

[Studio](../src/scripts/scene/studio.ts) owns one renderer, canvas and perspective camera. Both scene modules acquire the same initialization promise, set their own projection on draw and release their resources separately. The active scene moves the canvas into its stage. The final release disposes the renderer. Device loss notifies both owners.

[Closing motion](../src/scripts/motion/closing.ts) observes Journal and Interlude after page load. It selects the 2,560 px scan when the longest viewport edge times the pixel ratio (capped at 1.5) is at most 960 px. Larger targets use the 3,840 px scan. Rotation keeps the selected map. The controller waits for decoding and fonts. A successful first draw replaces the printed timeline and enables 600 svh for the hall. Contact adds 150 svh on desktop and 100 svh below 1000 × 680. The scroll margin and trigger use the same travel as the sticky page. The [hall](../src/scripts/scene/raphael.ts) projects the original scan onto a depth mesh, a separate plane for Plato and Aristotle and three foreground shapes. The speakers share the original z = 0 projection with the palm and the binary lettering. The inner listeners and column shafts recede behind them. A 660 × 600 single-channel offset map extends adjacent scan samples under the visible contour for both colour and hatching. The renderer releases this map with the hall. Its off-axis camera pulls back from Socrates, pauses on the hall and approaches the two central figures. Ten overlapping areas of the relief give the listeners distinct depths. A traced upper contour keeps the relief clear of the fluted columns. Vertex positions are set once at construction without another material or draw call. The camera arcs left on retreat, returns to the original eye for the wide hold and moves right early in the approach while both sides remain visible. It rises as it recenters. All model transforms stay fixed. The reclining figure and page share one rigid mesh. The optional stair texture fills the unused RGB area of the existing mask. If it fails to decode, the renderer uses nearby stone from the scan. The near shapes draw last so the sloping floor cannot cut through the seated figure. See the [registration and patch sources](ASSET_MANIFEST.md#hall-reconstruction).

The [Journal trace](../src/scripts/motion/perspective.ts) reads the bounding box of the word in the last title. An SVG path follows the text as the page rises. The [registration](../src/scripts/scene/registration.ts) gives the miniature and camera the same center and projected height. During decode, a masked crop of the small print can stand in for the first 55 vh of the crossing. At handoff the camera inherits that view and the scroll position. The last article can change independently of the painting.

The [fresco study](../src/scripts/scene/fresco.ts) computes a single RGBA texture from the loaded scan. Red controls where the drawing emerges around Socrates. Green controls how long pigment holds around the two speakers. Blue supplies the hatching and alpha the grain. The material samples the same texture in scan coordinates across the relief and the speakers and all three foreground shapes. The seed stays fixed when scrolling back. The hall owns and disposes this texture.

The [binary lettering](../src/scripts/ascii/inscription.ts) samples this field on a fixed grid in scan coordinates. The camera supplies its current center, view height and pigment threshold. A transparent canvas draws the digits from a small glyph atlas. Pausing ASCII hides that layer immediately and preserves the underlying etching. Each frame clears the full backing buffer with the identity transform, including when its resolution is capped below the viewport size.

The existing ticker samples both ScrollTrigger intervals at one scroll offset. The camera holds its last frame during reading pauses. ResizeObserver preserves the chapter fraction on rotation. The [closing point](../src/scripts/motion/quill.ts) follows a cubic path from Aristotle’s palm to the measured HTML period. The path only positions the point. The lettering canvas clears and hides at 96.2% of Interlude, when the heading starts to appear.

The [Contact page](../src/components/sections/Contact.astro) supplies the actual period. ResizeObserver measures it in page coordinates, subtracting the current heading rise. The heading reveals the opening words first, then the italic phrase. Stacked text uses separate clips. At 54% the floating point hides and the period becomes visible in the same update. The heading, portrait and links remain HTML. Focus on a contact control skips the entrance. The [layout handler](../src/scripts/home.ts) honors a new hash during a breakpoint or motion change before restoring the old reading position. Page hide releases the scene, and a persisted return can restore the offset. Failed assets and reduced motion leave the shorter illustrated layout available.

## Rendering path

Keep Astro responsible for reading order, navigation, links, captions and fallback images. Load one shared perspective camera and one transparent Three.js canvas on the homepage when the motion experience is eligible. Make the canvas decorative, hidden from assistive technology and transparent to pointer input. Keep the GPU bundle out of the journal, résumé and project pages.

| Path | Activation | Output |
| --- | --- | --- |
| Static HTML | Initial render, JavaScript disabled, or no usable graphics path | Readable chapters, real links and source images. No long empty pinned areas. |
| Reduced motion | Preference at load or changed during the visit | Still compositions in normal flow. Stop camera travel, wheel smoothing, scrubbing and continuous character motion. |
| Existing illustration path | While 3D prepares or when a chapter lacks its assets | Use the local plates, SVG and appropriate Canvas 2D behavior. Keep the current accessible mobile layout available. |
| Enhanced homepage | Renderer, scene and first frame ready | Camera, projected surfaces and material transitions synchronized with document scroll. Retain the HTML foreground. |

Use Three.js [WebGPURenderer](https://threejs.org/docs/pages/WebGPURenderer.html) to prefer WebGPU and allow its WebGL 2 backend. Exercise the WebGL 2 path explicitly with `forceWebGL` in development. Test a rejected initialization separately. A working canvas alone does not identify the backend.

Use [Three.js Shading Language](https://github.com/mrdoob/three.js/wiki/Three.js-Shading-Language) for the shared material logic where GPU processing adds value, starting with a single ink-to-paint threshold. Validate the effect on both backends. Reuse the current glyph coverage and alpha behavior. Retain a simple texture or source image if a material fails.

## Scroll and camera model

The [storyboard map](STORYBOARD.md#scroll-map) gives each chapter a **travel distance**. For a sticky stage, travel is the scroll interval between engagement and release. If a stage is 100 vh high and its desired travel is 450 vh, the simple wrapper estimate is 550 vh. Account for the shared transition between sections only once. Do not add automatic pin spacing to an already sized sticky interval.

Use measured positions in one coordinate system. For a chapter with measured top and end positions, and a scene with normalized bounds, evaluate the following values.

```text
chapterProgress = clamp((scrollY - startY) / (endY - startY), 0, 1)
sceneProgress   = clamp((chapterProgress - sceneStart) / (sceneEnd - sceneStart), 0, 1)
```

Require a positive interval before dividing. Use the following scene at an exact shared boundary and include the final endpoint of the chapter. For example, 44% through Home is halfway through 01.2, whose bounds are 22% and 66%. The same position reached by reversing or jumping should produce the same camera pose. Optional idle glyph changes can depend on time.

1. Let the browser own the scroll position. Preserve the existing fine-pointer Lenis driver. Native touch, keyboard and hash navigation must also update the scene.
2. Use ScrollTrigger to map the measured interval to progress. Choose one owner for each animated property. Retire the corresponding legacy tween when a scene takes over.
3. Evaluate camera position, look target, layer transforms, material opacity and HTML visibility from that progress. Hold the viewpoint steady during reading intervals. Avoid compounding wheel interpolation with camera lag.
4. Draw the active scene and, during transitions, the adjacent scene. Schedule the GPU render after the timeline update. Reuse the homepage ticker without adding a competing continuous render loop. Keep visible Canvas 2D plates active only where needed.
5. Refresh measurements after fonts load, at meaningful layout changes and on restored history entries. Recompute the pose from the current position. A resize should preserve the subject and never replay the introduction.

### Chapter boundaries

Define a shared screen landmark for each cut. For 01.3 → 02.1, project the gap between hand and cup into normalized screen coordinates. Compose the two hands around the same point at the start of About. Check both portrait and landscape. Keep skin, ink and decorative particles outside the gap.

For 07.2, give the stairs, floor and arches real depth. Limit camera movement around people to angles supported by the images. Keep the central pair legible. Fit the camera to the painted perspective before adding movement. At the widest pose, project the full scan width. Bias vertical cropping toward the vault and cap the centre at y = 640 in registration coordinates to keep the speakers in view.

### Navigation and focus

Maintain the eight native section IDs and the `#work` alias. Position a chapter’s hash target at the reading composition when the entrance is long. In particular, visiting `/#contact` should reveal the contact links. Preserve the current browser history and keyboard focus behavior. Avoid intercepting every link or forcing visitors through earlier scenes.

Use the actual section extent for folio tracking. Keep the active project visible when keyboard focus or pointer selection overrides the current scroll selection. When returning from a case study, restore the correct reading position and project. A decorative layer must never cover a focus indicator or a clickable link.

## Loading, recovery and performance

- **Start with a readable page.** Mount enhancements after capability checks. Keep the plate visible until the replacement frame succeeds. Avoid hiding the page behind an unbounded loader. Preserve deep links while assets arrive.
- **Limit resident assets.** Load the current scene first and prepare its neighbor. Start from a direct hash if present. Keep shared textures alive while either chapter uses them. Cancel or discard late results after a scene is abandoned.
- **Size for the device.** Choose a texture variant by its largest projected size. Start with a measured pixel ratio cap. Reduce resolution and optional effects before removing readable content. Test real devices before claiming a frame rate.
- **Handle interruptions.** On reduced motion, initialization error or device loss, restore a readable composition and release unused resources. When removing long scroll intervals, preserve the reader’s chapter and focus. On page hide, detach callbacks and suspend drawing. On a persisted return, restore once and refresh. Verify repeated toggles never duplicate listeners.
- **Release ownership.** Dispose of unused textures, materials, geometry and targets. A shared renderer lives until its final owner exits. Document resource ownership alongside the scene code. See the [Three.js cleanup guide](https://threejs.org/manual/pages/how-to-dispose-of-objects.html).
- **Measure the prototype.** Record browser, GPU or software renderer, backend, viewport, pixel ratio, cold start, frame times during camera moves, and resource counts before and after repeat visits. Compare to the existing site. Watch for a steady rise in memory, visible seams and changes to input latency.

## Verification implications

The current [Playwright suite](../tests/portfolio.spec.ts) covers content, input, responsiveness, canvas changes and accessibility. Project checkpoints use measured travel. A separate 384 px wheel test checks interpolation, interruption and sticky behavior within Relay. A screenshot of an empty canvas or a successful fallback does not verify GPU rendering.

The [Chromium graphics tests](../tests/painting.chromium.spec.ts) sample composited pixels at multiple scroll offsets, then compare the returning frame. They also exercise live preference changes, synthetic page restoration, initialization failure and WebGL context loss. The [whole-site review](evidence/phase-6/README.md) compares both rooms and the closing mark with the previous build and records the remaining hardware checks from the [verification matrix](IMPLEMENTATION_PLAN.md#verification-matrix).
