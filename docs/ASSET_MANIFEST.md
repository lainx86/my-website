# The Compass Mark · Asset manifest

Use this list with the [storyboard](STORYBOARD.md) to see what can be built from the repository. [ARTWORK.md](../ARTWORK.md) records the original sources, cutout process and archived covers. Dimensions below are intrinsic pixels, measured from the files at the start of planning. A finished cutout may still be too small for a close camera pass.

**Local** means the asset exists in this project. **Reference** means it informs the visual edition without a production file in the repository. **Needed** identifies work for the proposed sequence. The PDF contains visual references. Use the linked source reproductions when preparing new textures.

## Local plates

Paths in this table are relative to [public/images](../public/images/). The master and alternatives in each row share the indicated role. For SVG covers the dimensions describe the drawing’s viewport.

| Scenes | Master | Dimensions | Smaller variants | Role |
| --- | --- | --- | --- | --- |
| 01.1–01.3 | `socrates.webp` | 1424 × 1424 | `socrates-540.webp`, `socrates-840.webp` | Central figure, transparent |
| 01.2–01.3 | `cup.webp` | 392 × 348 | `cup-196.webp` | Near arm and cup, transparent |
| 01.1–01.2 | `crito.webp` | 780 × 940 | `crito-390.webp` | Seated disciple, transparent |
| 02.1–02.3 | `adam.webp` | 670 × 460 | `adam-382.webp` | Left hand, transparent |
| 02.1–02.3, 06.2 | `creator.webp` | 730 × 460 | `creator-418.webp` | Right hand and mirrored journal pointer, transparent |
| 04.1 | `relay.svg` | 1440 × 1080 | — | Globe with copper routes |
| 04.2 | `strata.svg` | 1440 × 1080 | — | Exploded schema and affected columns |
| 04.3 | `compass-plate.webp` | 1440 × 1080 | — | Portfolio cover captured from the current renderer |
| 05.1–05.2 | `capital.webp` | 480 × 190 | — | Applications, opaque |
| 05.1–05.2 | `shaft.webp` | 480 × 588 | — | Systems, opaque |
| 05.1–05.2 | `foot.webp` | 480 × 164 | — | Infrastructure, opaque |
| 07.1–07.3 | `vault.webp` | 840 × 786 | `vault-480.webp` | Architectural shell, transparent |
| 07.1–07.2 | `assembly.webp` | 1800 × 650 | `assembly-800.webp`, `assembly-1280.webp` | Crowd, transparent |
| 07.2 | `philosophers.webp` | 420 × 580 | — | Central pair, transparent |
| 08.3, masthead | `vermeer-pearl.jpg` | 500 × 585 | — | Portrait source for the clipped SVG |
| All chapters | `grain.webp` | 256 × 256 | — | Subtle paper texture |
| Sharing | `compass-mark.jpg` | 1200 × 630 | — | Social image, generated separately from the project cover |

### Other local materials

- **Proposals after R4, documentation only** · The [two sketches](cinematic/After-R4.pdf) and [HTML source](cinematic/after-r4.html) frame details of the same Raphael scan and reuse the two hand cutouts and the Relay cover. The delivery route, draft, proof and fold are original SVG studies. The existing font and print instructions below apply.
- **Director’s studies, documentation only** · [Two sheets](cinematic/Storyboard-Studies.pdf) and [editable HTML](cinematic/boards.html) use the local Doric shaft and detail views of the existing Dürer and Raphael scans. The diagrams, hypothetical cover, registration marks and ink samples are original SVG and Canvas studies. The samples use the local IBM Plex Mono font. Open the HTML after installing the project dependencies and print with backgrounds and CSS page sizes. Source links and rights for the reproductions appear in the [register](#source-register).
- **01.1–01.3** · [David, complete painting](../src/assets/death-of-socrates.jpg), opaque JPEG, 4,000 × 2,663. Astro generates one opaque 4,000 × 2,663 WebP at quality 86. The [opening scene](../src/scripts/scene/david.ts) samples the intact composition and applies its ink and reconstruction materials at runtime. See the [source register](#source-register) for the original scan and rights.
- **03.3 → 04** · Original SVG tooth slots and [frame ticks](../src/components/sections/Work.astro) use [coordinates from the shaft](../src/scripts/motion/flutes.ts).
- **04 → 05.1** · The [binding sequence](../src/scripts/scene/binding.ts) reuses the final study and the three local column plates above. Construction circles, paper grain, stitches, torn edges and character positions are drawn at runtime. No additional artwork or video is loaded.
- **04 · Selected works** · The [binding and ribbon](../src/components/sections/Work.astro) use CSS. The [leaf](../src/scripts/scene/book.ts) prints the existing project image on the front and typesets the incoming entry on its back. It needs no additional artwork.
- **Relay study** · [Cellarius](../src/assets/cellarius.jpg), 1,200 × 1,028 JPEG. Astro serves a 740 px wide WebP for this optional detail. The three Phase 4 scans and their WebP derivatives are opaque. The red circle has a radius of approximately 440 px around (600, 514). The browser clips the print to the rim. The [project overlay](../src/components/ui/ProjectStudy.astro) follows the copper arc in Relay’s 1,440 × 1,080 view.
- **04.2 → 04.3** · Original delivery record, comparison table and vermilion deletion marks over the existing covers. The [lettering study](../src/scripts/ascii/renderer.ts) samples the robe in `compass-plate.webp` at zero-based cell (46, 27) on a 96 × 45 grid. The [Phase 6 export](../public/images/compass-plate.webp) keeps that cell on a fold of the robe at x 690–704 and y 648–671. Recheck it after changing the cover.
- **05.3 → 06.2** · [Dürer](../src/assets/melencolia.jpg), 2,820 × 3,561 JPEG. The [ink study](../src/scripts/motion/ink.ts) registers the tips at (1588, 2157) and (1816, 2117) in source pixels from the top left. Astro serves a 1,800 × 2,273 WebP for the warm-toned close-up, full print and grayscale margin reproduction. A 512 px wide WebP supplies the circular detail in compact and reduced-motion layouts.
- **06.3–07.3** · [Raphael](../src/assets/school-of-athens.jpg), 3,840 × 2,677 JPEG. Astro makes a 900 × 627 WebP for the miniature. The miniature and hall share the [Socrates detail](../src/scripts/scene/registration.ts) at (465, 540) in one-third scan units. The hall uses opaque WebP files at quality 84, either 2,560 × 1,785 (1,282,686 bytes) or 3,840 × 2,677 (2,787,038 bytes). Both use the same registration and masks. The closing view centers the gestures at (665, 541). All three derivatives use the same CC0 reproduction by Wilfredor.
- [favicon.svg](../public/favicon.svg) embeds and clips the Vermeer reproduction. Use that transparent portrait in the tab, masthead and [contact seal](../src/components/ui/Laurel.astro).
- **03.1–03.3** · Johannes Vermeer, [View of Delft](https://commons.wikimedia.org/wiki/File:View_of_Delft,_by_Johannes_Vermeer.jpg), c. 1660–61, Mauritshuis, public domain, and [A Lady Writing](https://commons.wikimedia.org/wiki/File:Johannes_Vermeer,_A_Lady_Writing,_c._1665,_NGA_46437.jpg), c. 1665, National Gallery of Art, Washington, CC0. Both reproductions come from Wikimedia Commons. The [harbour](../src/assets/vermeer-delft.jpg) and [writer](../src/assets/vermeer-writing.jpg) are 1,800 px JPEGs. Astro serves 1,440 px WebPs. The [paintings](../src/components/ui/Mechanism.astro) share a centred 720 × 600 crop. The [ink transfer](../src/scripts/motion/etching.ts) samples the hands and the dark edges of the Delft waterfront. The route and pen strokes are original SVG overlays.
- The Doric column uses three geometric illustrations. Relay is an original drawing using [Natural Earth](https://www.naturalearthdata.com/) geography. Strata is original artwork. Earlier sample covers remain outside the public site in [previous-covers](../src/assets/previous-covers/).
- Fontsource provides EB Garamond and IBM Plex Mono locally. Keep the [Garamond license](../public/fonts/eb-garamond-license.txt) and [Plex license](../public/fonts/ibm-plex-mono-license.txt) with the distribution.
- The [résumé PDF](../public/feby-syarief.pdf), project cover and social image are generated files. See the [export instructions](../README.md#replacing-the-draft-content) before refreshing them. The visual storyboard is a separate document.

## Source register

These entries identify the specific reproductions selected for the site or visual PDF. When choosing a different scan, check that scan’s credit and reuse statement.

| Source and credit | Status and use |
| --- | --- |
| Jacques Louis David, [The Death of Socrates](https://www.metmuseum.org/art/collection/search/436105), The Met, 31.45. [4,000 × 2,663 image](https://images.metmuseum.org/CRDImages/ep/original/DP-13139-001.jpg) | Local source and cutouts. The Met marks this work public domain. The red figure and the room now have separate geometry. |
| Michelangelo, [The Creation of Adam, detail](https://commons.wikimedia.org/wiki/File:Creation_of_Adam_(Michelangelo)_Detail.jpg), Wikimedia Commons | Local cutouts from the 1,400 × 1,047 public-domain detail. Preserve the negative space around both fingertips. |
| Leonardo da Vinci, *Codex Atlanticus*, f. 964r, [Museo Leonardiano clock study](https://museoleonardiano.it/en/opera/clock-mechanism/) | Historical reference for the retired clock. No museum photograph or manuscript scan is included for production. |
| Andreas Cellarius, *Harmonia Macrocosmica*, [The Public Domain Review](https://publicdomainreview.org/collection/the-celestial-atlas-of-andreas-cellarius-1660/), [selected image](https://pdr-assets.b-cdn.net/collections/the-celestial-atlas-of-andreas-cellarius-1660/43222488160_d36f171260_o.jpg) | Local source for the optional Relay study. The selected image is “Copernican System of the Universe” from the Glen McLaughlin collection, Stanford Libraries, Public Domain Mark. Other scans on the same page have different terms. |
| Albrecht Dürer, [Melencolia I](https://www.metmuseum.org/art/collection/search/336228), 1514, The Met. [Selected image](https://images.metmuseum.org/CRDImages/dp/original/DP820348.jpg) | Local source for 05.3 and 06.1. The Met marks the print public domain. Take the tool detail and the seated figure from the same reproduction. |
| Raphael, [The School of Athens](https://commons.wikimedia.org/wiki/File:The_School_of_Athens_by_Raffaello_Sanzio_da_Urbino.jpg), reproduction by Wilfredor | Local miniature and cutouts from the 3,840 × 2,677 version. The project credits the reproduction as CC0. Use the same perspective for the miniature, full view and architectural reconstruction. |
| Johannes Vermeer, [Girl with a Pearl Earring](https://commons.wikimedia.org/wiki/File:Meisje_met_de_parel.jpg), Mauritshuis | Local public-domain reproduction. The 500 × 585 JPEG supplies the portrait clipped inside the favicon. |

## Opening reconstruction

- **01.1–01.3 · David.** The original 392 × 348 transparent cup has about 138 pixels across the rim, the same detail as the Met scan. Keep it in the opening print. For the push, Codex traced one continuous figure against the 1,000 × 1,600 source region starting at (1200, 850). The [outline and mesh](../src/scripts/scene/room.ts) preserve the bearer’s grip. An in-memory 1,440 × 1,640 mask starting at (1180, 830) stores the reconstruction area in red and the protected contour of Socrates’ arm in green. The source JPEG stays untouched.
- **Reconstructed areas.** Codex used the [room material](../src/scripts/scene/david.ts) to project nearby pixels into the mask. Approximate donor boxes in the Met scan, in pixels from the top left, are stone (2158–2368, 1288–1420), folded linen (1966–2056, 1630–1805), timber (1840–1970, 1870–1965) and floor (1920–2100, 1990–2400). At the rim the overlap of the two masks samples the wrist 57 pixels to the right and 9 pixels higher. Only the narrow areas revealed by this path are intended for viewing. These surfaces are an interpretation of what the bearer hides. The material and mask can be inspected separately from the original reproduction.
- **02.1–02.3 · Michelangelo.** Both [hand masks](../src/components/sections/About.astro) retain the original transparent edges. At the cut the pair spans at most 1,400 CSS pixels including the gap. The detailed images give way to the local ASCII prints as the study recedes. A separate CSS point starts at (335, 272) in the 700 × 580 drawing. See the [original matched frames](evidence/phase-3/README.md) and [revised ASCII transition](evidence/ascii-transition/README.md) for all three crops. The letter paths sample the existing red and green masks near the cup and arm and end on a 140 × 29 grid sampled from the two cutouts. No new source artwork is used.

## Hall reconstruction

- **06.3–07.3 · The conversation** · The [earlier tile](evidence/r3/README.md) is archived. The [new study](../src/scripts/scene/fresco.ts) samples the same scan at 1,920 × 1,339. Codex authored the paper grain, figure masks, hatching and timing fields for the two washes. The [SVG trace](../src/scripts/motion/perspective.ts) starts at the name. The [binary lettering](../src/scripts/ascii/inscription.ts) samples the hatching and the [point](../src/scripts/motion/quill.ts) starts at (685, 551) on the open palm. All are generated locally at runtime. Wilfredor’s existing credit covers the source.

- **07.1–07.3** · Codex registered the [hall geometry](../src/scripts/scene/raphael.ts) to the full reproduction above. Coordinates in that file are scan pixels divided by three, with the origin at top left. A relief mesh follows the vaults, steps and tiled aisle. The speakers share a rigid outline traced from a 660 × 600 region beginning at pixel (1704, 1440) in the same scan. The renderer samples adjacent robes and masonry behind their shoulders without loading another image. The 420 × 580 cutout remains in the printed study. The final view keeps both painted hands on the same plane.
- **Foreground** · Three traced outlines separate the seated writer with his stone block, the reclining reader with his cushion and page, and the scholars at the lower right. A transparent 2,400 × 900 runtime mask starts at scan pixel (1440, 1800). Alpha marks the concealed surfaces. Red encodes the donor row above the scholars. The shader extends nearby fabric from the same horizontal position and borrows stone from the central aisle. In one-third coordinates the donor columns are 674 + 0.016x for steps and 550 + 0.25x for tiles, blended over rows 778–792. These narrow fills interpret the hidden areas only for the tested camera move. The JPEG stays intact.
- **07.2 · Concealed stone** · [Limestone study](../src/assets/athens-steps.png), 2172 × 724, generated with OpenAI ImageGen using the Wilfredor reproduction as a colour reference. Astro delivers a 1086 × 362 WebP. The hall fits four bands to the stair edges in the foreground mask and blends their texture at up to 22% with nearby stone. This is an artistic reconstruction. All people and visible painted details come from the original scan.
- **08.1–08.3** · The screen point and the existing period share the lapis colour. [Contact](../src/components/sections/Contact.astro) uses the original [branches](../src/components/ui/Laurel.astro) and clipped Vermeer portrait.

## Preparation queue

| Priority and scenes | Needed | Acceptance check |
| --- | --- | --- |
| Implemented · 01.1–01.3 | Registered the opening and traced the bearer. See [opening reconstruction](#opening-reconstruction). | At the closest frame and the widest offset, no holes, duplicate fingers, matte halos or floating edges appear. |
| Implemented · 02.1–02.3 | Registered both gaps, the hand masks and the lapis point. | At portrait and landscape sizes, no glyph joins the fingertips. The point stays inside the gap. |
| Implemented · 03.1–04.1 | Registered the harbour route and pen against the two Vermeer scans. | The 4∶3 proof aligns with the selected plate. |
| Implemented · 04.1–04.3 | Overlaid the route, station, table and deletion marks on the original covers. Sampled the target glyph in the robe. | Two attempts reach one destination. A removed column stays identifiable. The chosen letter belongs to the robe. |
| Implemented · 05.1–06.2 | Checked the opaque plates and registered the dividers and margin figure from Dürer. | In [R1](evidence/r1/README.md), the two tips match a cell width and the left tip becomes the title’s period. Both articles remain clear. |
| Implemented · 07.1–07.3 | Registered the full scan and miniature, traced two groups and built the [hall surfaces](#hall-reconstruction). | The camera holds Socrates, the full composition and the speakers. The point starts on the open palm. |
| Implemented · 08.1–08.3 | Reused the mark, portrait and branches. Measured the rendered period. | The point lands correctly after font loading, line wrapping and resize. |

Keep original pixels and reconstructed areas distinguishable in the working material. Record who made each reconstruction, the source crop and what was filled in. The current hand-traced cutouts retain their original provenance. For new assets record the local path, dimensions, variant sizes, transparency, author, source URL, reuse terms and scene IDs. Update [image credits](../src/components/sections/Contact.astro), the [colophon](../src/pages/colophon.astro) and [artwork notes](../ARTWORK.md) as new works enter the public site.
