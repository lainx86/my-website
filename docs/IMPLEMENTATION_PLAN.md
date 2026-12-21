# The Compass Mark · Implementation plan

**Current position** · Phase 6 completes the local review of all 24 scenes. [Inspect the comparisons, measurements and limitations](evidence/phase-6/README.md). The [new ASCII transition](evidence/ascii-transition/README.md) supersedes the original Home–About dissolve. The next check is desktop Home on a physical GPU, followed by touch and trackpad pacing. Public content marked draft, sample or concept still needs confirmation. No release has been made.

**Creative revisions** · [R1](evidence/r1/README.md), [R2](evidence/r2/README.md), [R3](evidence/r3/README.md) and [R4](evidence/r4/README.md) are complete locally. The [R4 handoff](R4_HANDOFF.md) records the earlier pause.

**After R4 · Point 1** · [The conversation](evidence/conversation/README.md) replaces the floor and sky cuts in 06.3–08.2. The [editable storyboard](STORYBOARD.md) records the current cut from the dissolving fresco to the invitation.

**Scroll review** · [Items 1 and 2](SCROLL_AUDIT.md) implemented locally. The updated storyboard shortens reading pauses in About, Projects and Journal. Item 3 records the desktop benchmark and book rendering changes. [Item 4](SCROLL_AUDIT.md#4-scroll-response--audit-only) records a small reversal that continued downward and a manual book choice that reset on wheel input. Lenis is unchanged. Physical GPU and trackpad profiling remain open.

**Selected works · Still covers** · All entries use their own static cover. The optional project illustrations and mobile ASCII reveal have been removed. Older previews show the previous cover treatments. Page turns and the binding sequence remain.

**Selected works → Skills** · [Binding preview and checks](evidence/binding/README.md). Twelve turning leaves, a torn seam and a column assembled from characters replace the R2 exit. The original entrance remains. Check pacing on a physical phone and trackpad.

**Selected works · Book** · [Preview and checks](evidence/book/README.md) for the scroll-driven volume. The collection controls the selection, page order and length. The résumé keeps its separate limit. Check the page turns on physical phones and other browser engines.

**Experience · Vermeer** · [The harbour and the pen](evidence/vermeer/README.md) replace the drawn street and manuscript in 02.3–04.1. The two roles share one picture area during desktop scroll. The original 400 svh timeline and the 4∶3 project opening remain in place.

**After R4 · Point 2** · [Delivery and editorial proofs](evidence/delivery/README.md) supersede the axle, train and paper feed in 02.3–04.1. The sample roles, chapter distances, project selection and transition into Skills stay intact.

The checkboxes below record progress. Mark a task complete when its output can be inspected. Record the evidence in the [work log](#work-log). Adjust the sequence if a prototype changes an assumption.

## Phase 1 — Direction and storyboard

- [x] Establish the hybrid manuscript and painted-room approach in [Art direction](ART_DIRECTION.md).
- [x] Map eight chapters, 24 scenes and seven transitions in the [visual PDF](The-Compass-Mark-Storyboard.pdf) and [editable storyboard](STORYBOARD.md).
- [x] Identify local assets and missing layers in the [manifest](ASSET_MANIFEST.md).
- [x] Document existing behavior and proposed rendering paths in [Technical architecture](TECHNICAL_ARCHITECTURE.md).
- [x] Compare the proposed pacing with the first working camera pass. Update the map if a reading pause or transition needs more space.

The visual direction is agreed. Timings, precise camera paths, quality settings and the final set of additional images remain open to testing.

## Phase 2 — Rendering foundation

**Depends on** the first storyboard pass. The following work can begin with the current plates.

- [x] Capture the existing Home, About and direct Contact compositions. Record load behavior, input response and the baseline bundle before adding graphics code.
- [x] Plot the screen positions of the cup, fingertips and point for the three review sizes. Inspect the source cutouts at their intended scale. Flag missing detail before building materials.
- [x] Add Three.js as a pinned dependency for the homepage. Test one camera, a simple textured surface, an ink transition and a readable fallback. Record the backend actually used.
- [x] Integrate measured chapter progress with the existing GSAP ticker and native scroll. Exercise initialization failure, page restoration, resize and motion preference changes.
- [x] Confirm the reading pages still load without the homepage renderer or GSAP.

**Evidence** · Capture the same test composition on WebGPU, WebGL 2 and the static path. Record unavailable paths explicitly. Verify that a failed import still leaves working HTML and no empty extended scroll region.

## Phase 3 — Opening prototype

**Depends on** the rendering foundation and the two opening rows of the [preparation queue](ASSET_MANIFEST.md#preparation-queue).

- [x] **01.1** Preserve immediate access to the name and profession. Match the existing compass, type and ASCII plate before the first camera move.
- [x] **01.2** Introduce the room, a foreground figure and physical surfaces. Check the newly exposed walls, bedding and edges during the forward move.
- [x] **01.3 → 02.1** Transfer the empty space above the cup to the gap between fingertips. Keep a matched pair of frames on each side of the transition for every review size.
- [x] **02.2** Hold a readable biography. Check portrait stacking, direct `/#about` entry and keyboard focus.
- [x] **02.3** Let the point settle on the first axle. Use the current clock as a temporary destination while later chapters retain their existing layout.
- [x] Test the six scenes forward, backward and after a jump. Review timing with the static compositions alongside the moving version. Record any changes to the storyboard.

**Evidence** · A short reversible capture and representative stills from all three sizes, plus performance measurements. A successful pass has no joined fingers, duplicate subjects, exposed texture boundaries, unreadable copy or loss of navigation.

## Phase 4 — Experience, Projects, Skills and Journal

**Depends on** the opening prototype’s working camera, recovery behavior and measured layout.

- [x] **03** Give the clock depth and preserve the tooth ratios. Keep sample role labels. Match the wheel to the chosen Cellarius ring.
- [x] **04** Build the route, schema and glyph sequence. Synchronize each case study with its actual content entry. Keep Concept labels, focus, hover, Back and the single-project layout working.
- [x] **05** Separate the column and associate the three skills with their correct parts. Land the measuring tip on the journal margin.
- [x] **06** Keep the article links still while reading. Follow keyboard focus as well as pointer movement. Prepare the miniature Raphael study for the next chapter.
- [x] Review each adjacent pair in reverse. Check independent entry through every header link and the legacy `#work` alias.

**Evidence** · Direct navigation lands on readable content, project selection matches the open study, and both journal links work without completing the animation.

## Phase 5 — Raphael and Contact

**Depends on** the Journal miniature, the Raphael layers and the closing mark from the existing homepage.

- [x] **07.1** Align the miniature and the original composition before moving through its border.
- [x] **07.2** Build the steps, floor and arches. Separate foreground groups and test the central pair at the closest point.
- [x] **07.3 → 08.1** Lift the gaze through the arch. Transfer the vanishing point onto the returning paper.
- [x] **08.2–08.3** Align the point to the real heading after fonts load. Restore the portrait, branches, email and footer. Verify the entire closing composition from `/#contact`.

**Evidence** · Review the perspective from the side shift and ascent, then reverse from the closing period. Check email, copy, GitHub, résumé, image credits and Back to top.

## Phase 6 — Whole-site review

- [x] Run the [verification matrix](#verification-matrix) locally across the full sequence and record hardware gaps. Compare frame times, resource use and responsiveness against the baseline.
- [x] Revisit desktop scroll distances and compact layouts. Remove any extra travel that only delays the next readable state.
- [x] Update the [colophon](../src/pages/colophon.astro), image credits, [artwork records](../ARTWORK.md) and affected technical writing to describe the actual build.
- [x] Refresh the generated portfolio cover and social image if the opening changes. Refresh the résumé PDF if its content changes. Inspect the exported files using the [README instructions](../README.md#replacing-the-draft-content).
- [x] Record a fresh production build and browser results. Keep unconfirmed biography, employers, dates, tools and concept projects visibly provisional.

**Evidence** · [Phase 6 review](evidence/phase-6/README.md). The desktop map stands. Compact Contact uses 100 svh, saving half a viewport. The software renderer still stalls in desktop Home. Physical device checks remain open.

## Cinematic revisions

[Narrative audit](CINEMATIC_AUDIT.md) · [Visual studies](cinematic/Storyboard-Studies.pdf) · [Scene map](STORYBOARD.md#scroll-map)

Keep the [cup and fingertips](evidence/ascii-transition/README.md) as the reference. For every cut, disable opacity changes on the moving objects and check that the viewer can still follow the action in either direction. Start with the existing scroll distances. Preserve reading holds and direct links.

### R1 · Skills → Dürer → Journal

[Six poses, reading position and reversible clip](evidence/r1/README.md) · [Phase 4 Skills](evidence/phase-4/skills.jpg) · [Phase 4 Journal](evidence/phase-4/journal.jpg)

- [x] **R1a · Establish the six poses.** Registered both divider tips on the [source scan](../src/assets/melencolia.jpg). The left tip stays fixed as the measure turns. The puncture returns to the period of the [HTML heading](../src/components/sections/Journal.astro).
- [x] **R1b · Connect the poses.** The [ink study](../src/scripts/motion/ink.ts) measures one cell. [Impressions](../src/scripts/ascii/impressions.ts) uses the [ASCII atlas](../src/scripts/ascii/renderer.ts) to compare ink coverage and build the title. Scrolling backward restores the same six poses.
- [x] **R1c · Verify the cut.** The [portfolio tests](../tests/portfolio.spec.ts) check the pivot and span, ink lengths, period, ASCII pause, unavailable engraving, resize, reduced motion, focus and reading hold. [Compact and desktop captures](evidence/r1/README.md) include forward and reverse travel.

**Implemented timing** · Skills 76–100% contributes 84 svh and Journal 0–20% contributes 40 svh. The 20–78% Journal reading hold and the 25% hash landing remain in place. If 124 svh feels rushed, combine the first two poses before adding travel. The test is whether a viewer can explain what the dividers measured and where the title's period came from.

### R2 · Clockwork → Selected Work → column

**Design both cuts around the same frame.** Keep the current editorial selection editable through the work collection. The existing three-item homepage limit is a separate editorial choice.

- [x] **R2a · Remove ordering assumptions.** The [pinion](../src/scripts/motion/mechanism.ts) feeds the active [cover frame](../src/components/sections/Work.astro) four teeth into registration. Relay’s atlas and the other individual studies stay inside their own covers.
- [x] **R2b · Build the exit.** The [frame marks](../src/scripts/motion/press.ts) meet the axis and thirteen flute positions. The [archive](../src/scripts/motion/archive.ts) preserves an explicit choice on reverse scroll and Back.
- [x] **R2c · Verify with substitute data.** [Fixture tests](../tests/selection.spec.ts) cover reordered, replaced, single and empty selections, missing and delayed artwork, keyboard, pointer, Back and direct hashes. [Review both cuts](evidence/r2/README.md).

### R3 · Journal → Raphael

- [x] Align the Journal margin with the [camera origin](../src/scripts/scene/registration.ts). Extend two [floor guides](evidence/r3/README.md) and move the nearest tile beyond the print before the camera enters.
- [x] Compare [the earlier entry](evidence/phase-5/entry.jpg) with [matched frames and a reversible clip](evidence/r3/README.md). Check reverse registration, delayed scan loading and direct entry to Interlude and Contact.

### R4 · Opening and closing accents

- [x] After R2, synchronize the axle landing and first gear engagement in 02.3 → 03.1. Preserve the gear ratios and verify the first contact in reverse.
- [x] After R3, follow Plato's gesture toward the sky in 07.3 → 08.2. Carry one blue mark through the returning paper until it completes the invitation. Keep Contact usable on direct entry.
- [x] Repeat the full journey with the [verification matrix](#verification-matrix). Compare the result with the [Phase 6 measurements](evidence/phase-6/README.md). Document any revised timing in the storyboard and identify hardware checks still outstanding.

### After R4 · The conversation

- [x] **06.3–07.1** · Follow the last article to Socrates with the [Journal trace](../src/scripts/motion/perspective.ts). Keep the detail when the article changes.
- [x] **07.1–07.3** · Open the [drawing](../src/scripts/scene/fresco.ts) into the full hall. Approach Plato and Aristotle and let the colour return to hatching.
- [x] **07.3–08.2** · Follow the [blue point](../src/scripts/motion/quill.ts). Register the point with the HTML period. [Review forward and reverse frames](evidence/conversation/README.md).

**For each revision** · Run the [local checks](#local-commands) against a fresh build. Save forward and reverse frames at 1440 × 900, 390 × 844 and 844 × 390, including the simpler layouts where applicable. Record observed rendering paths, findings and the next task in the [work log](#work-log).

## Verification matrix

| Scenario | What to check |
| --- | --- |
| 1440 × 900 desktop | Full composition, trackpad or mouse wheel travel, reverse at cuts, readable holds and no unintended blank frames |
| 390 × 844 portrait | Touch scroll, fingertip gap, readable biography, menu and stacked studies |
| 844 × 390 landscape | Crops, short viewport behavior, reachable titles and visible focus |
| 568 × 320 compact menu | Scroll the menu independently, resize to desktop, then scroll over the header |
| Keyboard, deep links and history | Skip link, Tab, Home, End, section links, direct entry, Back and Forward, including interruptions during wheel motion |
| Reduced motion and no JavaScript | Check reduced motion at launch and during a transition. Separately disable scripts. Inspect still images, reading order, title links and contact access. |
| Graphics paths | Verify WebGPU and forced WebGL 2 separately. Exercise initialization failure, missing textures, device loss and late asset arrival. Confirm the visible fallback. |
| Repeated visits | Navigate away and back, resize across breakpoints, hide and restore the tab. Check one active driver, no accumulating resources and no stale selection. |
| Accessibility and content | Keep axe scans, manual focus checks, alt text, real links, ASCII pause, draft flags and downloadable résumé coverage. |

### Local commands

Follow the [project setup](../README.md#preview-and-test). The Playwright suite uses the built site. Rebuild after source changes.

```sh
npm run check
VERCEL_ENV=production npm run build
npm test
```

For comparison frames, start `npm run dev` separately and set `BASE_URL` to the URL it reports. These examples use port 4321. The capture helper writes to `test-results/`, which Playwright may clear on its next run.

```sh
BASE_URL=http://127.0.0.1:4321 node tests/capture.mjs 1440x900 home about contact
BASE_URL=http://127.0.0.1:4321 node tests/capture.mjs 390x844 home about
BASE_URL=http://127.0.0.1:4321 node tests/capture.mjs 844x390 home about
```

The helper infers touch from widths below 800 px. Test landscape touch separately. Use measured scroll offsets for intermediate frames. Keep the [browser tests](../tests/portfolio.spec.ts) aligned with actual behavior as the scene distances change.

## Work log

| Baseline | Evidence | Next action |
| --- | --- | --- |
| `27af27e` · Lenis portfolio | Previous verification built 13 static pages and passed 48 Playwright cases across Chromium, Firefox and WebKit. This covered the existing Canvas 2D and SVG experience. | Preserve a comparison capture before introducing Three.js. |
| Storyboard edition 01 | Checked all 24 scene IDs, titles and percentage ranges against PDF pages 3–10. The eight distances total 3,250 vh. Verified the local links, 26 image filenames and dimensions of 17 primary images. No GPU prototype has been tested. | Begin phase 2 with the existing homepage and the cup-to-fingertips transition. |
| Phase 2 on `27af27e` · Home | [Baseline, comparisons and measurements](evidence/phase-2/README.md). Astro check passed, 13 pages built and 58 Playwright cases passed across Chromium, Firefox and WebKit. Chromium rendered WebGPU and WebGL 2 in software. | Prepare the near arm, cup and concealed surfaces. Recheck the landscape crop, close-up detail and rendering cost on physical devices before extending the camera path. |
| Phase 3 on `27af27e` · 01.1–02.3 | [Reversible journey, paired frames and measurements](evidence/phase-3/README.md). Astro check passed, 13 pages built and 64 Playwright cases passed in Chromium, Firefox and WebKit. WebGPU and forced WebGL 2 ran under Chromium SwiftShader. | Review the pacing, reconstructed surfaces and lettering on physical GPUs and phones. The next implementation task is the clock in 03.1, starting from the existing first hub. |
| Phase 4 on `27af27e` · 03.1–06.3 | [Matched frames, layouts and test notes](evidence/phase-4/README.md). Astro check passed, 13 pages built and all 79 Playwright cases passed in two runs. SVG, HTML and Canvas 2D ran in Chromium, Firefox and WebKit. The opening also ran with WebGPU and WebGL 2 under Chromium SwiftShader. | Review physical touch and wheel pacing. Register the 06.3 floor line with the 07.1 full scan before modeling the steps and architecture. |
| Phase 5 on `27af27e` · 07.1–08.3 | [Entry, ascent, reverse frames and direct Contact](evidence/phase-5/README.md). Astro check passed and 13 pages built. All 83 retained Playwright cases and one temporary capture run passed across Chromium, Firefox and WebKit. Chromium rendered both rooms using WebGPU and WebGL 2 with SwiftShader. | Phase 6 starts with the full journey on physical hardware. Check the cost of the full scan, the foreground edges in motion and the short-screen footer. |
| Phase 6 on `27af27e` · 01.1–08.3 | [Whole-site review, exports and performance comparison](evidence/phase-6/README.md). Astro check passed and the production build generated 13 pages. All 90 unique Playwright cases passed across multiple runs in Chromium, Firefox and WebKit. Chromium ran WebGPU and forced WebGL 2 on SwiftShader. | Profile the opening on a physical GPU, check the hall and footer on phones and test real trackpad input and WebGPU device loss. Keep the provisional content flagged. |
| Follow-up on `27af27e` · 01.3 → 02.1 | [ASCII transfer, clip and three layouts](evidence/ascii-transition/README.md). The letters trace the two silhouettes and reveal the painted hands from the fingertips out. Astro check passed, 13 pages built and all 90 cases passed across Chromium, Firefox and WebKit. Chromium verified forward and reverse lettering with WebGPU and WebGL 2 on SwiftShader. | Check the moving letters at phone density and the handoff from the cup on a physical GPU. |
| Direction review after Phase 6 · all seven cuts | [Cinematic audit](CINEMATIC_AUDIT.md) and [two storyboard sheets](cinematic/Storyboard-Studies.pdf). Documentation only. The project list stays editable and each cut needs visible continuity independent of opacity. | Prototype the six Dürer poses first. Test the project frame with a completely different selection. Review each cut in reverse before changing chapter travel. |
| Revision planning after the audit | [R1–R4 checklist](#cinematic-revisions) added. All implementation tasks remain open. | R1a · Frame the six Dürer poses using the actual divider tips and Journal period. |
| Revision R1 · 05.3 → 06.1 | [Six poses, reversible clip and compact stills](evidence/r1/README.md). Canvas 2D follows the cell, dividers and ink into the heading. The cut retains 124 svh. Astro check passed and the build generated 13 pages. All 96 Playwright cases passed in Chromium, Firefox and WebKit after fixing resize and keyboard focus. The opening and closing rooms also ran on WebGPU and WebGL 2 via SwiftShader in Chromium. | Review wheel and trackpad pacing on physical hardware. R2a will connect the clock to the active project frame when requested. |
| Revision R2 · 03.3 → 05.1 | [Clock feed, cover guides and compact layouts](evidence/r2/README.md). HTML, SVG and optional Canvas 2D lettering. Astro check passed, 13 pages built and 114 cases passed across Chromium, Firefox and WebKit. Chromium exercised the rooms on WebGPU and WebGL 2 via SwiftShader. | Check pacing with a physical trackpad and ask a new viewer what moves the sheet. Next is R3, the Journal margin and Raphael floor. |
| Revision R3 · 06.3 → 07.1 | [Margin, projecting tile, return and test notes](evidence/r3/README.md). SVG and CSS share the camera origin. Chromium exercised WebGPU and WebGL 2 via SwiftShader. The production build generated 13 pages. The final 37 targeted cases passed across Chromium, Firefox and WebKit with one retry. The four new cases passed twice after a test synchronization fix. | Verify pacing on physical devices. Next is R4, the axle engagement and the closing gesture. |
| Revision R4 · 02.3 → 03.1 and 07.3 → 08.2 | [Forward and reverse frames, reduced motion and Phase 6 comparison](evidence/r4/README.md). The axle lands before engagement. The sky closes around one point which completes the Contact heading. The desktop map stays at 3,250 vh. Astro checked 64 files and built 13 pages. All 124 Playwright cases passed across Chromium, Firefox and WebKit after a precision fix in the clock test. Chromium exercised WebGPU and WebGL 2 with SwiftShader. | Check desktop Home on a physical GPU, then trackpad and phone pacing, background restoration and WebGPU device loss. Confirm the draft content before release. |
| After R4 · 06.3 → 08.2 | [Clip, frame comparisons and still layouts](evidence/conversation/README.md). The name leads to Socrates and two painted gestures write the invitation. Astro checked 65 files and built 13 pages. Of 125 cases on the final build across Chromium, Firefox and WebKit, 119 passed together and six Chromium timeouts passed on a single-worker rerun. Chromium exercised WebGPU and WebGL 2 via SwiftShader. | Review pacing and first draw on a physical GPU, trackpad and phone. The Experience proposal is separate. |
| After R4 · 02.3 → 04.1 | [Hand prints, delivery route and editorial proof](evidence/delivery/README.md). The active cover takes over the preview. Astro checked 66 files and built 13 pages. All 37 targeted Playwright cases passed on the final build across Chromium, Firefox and WebKit. Captures used Chromium with SwiftShader WebGL 2 for the opening and Canvas 2D and SVG for the transfer. | Check the arc with a physical trackpad and phone. Review both drawings when the sample roles change. |
| Binary lettering · 07.3 | [Forward and reverse](evidence/conversation/binary.mp4). Digits follow the pigment field and clear before the invitation. The point moves without a trail. Ten Chromium tests passed on the production build including WebGPU and WebGL 2 via SwiftShader. A separate 1910 × 953 test verified a fully clear buffer after waiting for the first frame. | Check on a physical phone. |
| Frozen hall · 07.2 | [Camera pass and captures](evidence/passage/README.md). The camera crosses the steps around three still foreground groups. Generated limestone supplements the original stone patches. Both software rendering paths passed the return check. | Verify on a physical phone and hardware GPU. Repeat the two navigation checks with WebKit dependencies installed. |
| Full-width gathering · 07.2 | [Wide framing](evidence/passage/wide-hall.jpg). Nine Chromium checks passed, including the two edges at 1910 × 953 and return scroll on WebGPU and WebGL 2. | Check hardware rendering on a phone. |
| Speakers · 07.2 | [Isolated central pair](evidence/passage/README.md). The inner listeners pass behind the shared silhouette. All 76 pairs of source frames matched on return. | Inspect the shoulder edges on a physical phone. |
| Crowd parallax · 07.2 | [Camera study](evidence/passage/README.md). Ten additional groups share a fixed relief. All 90 frames matched on return. | Check on a physical phone and hardware GPU. |

For future entries include the revision, scenes changed, browsers or devices, graphics backend actually observed, evidence location, remaining issues and the next concrete task.
