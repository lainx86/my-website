# Artwork notes

## Header and contact seal

Johannes Vermeer, [Girl with a Pearl Earring](https://commons.wikimedia.org/wiki/File:Meisje_met_de_parel.jpg), ca. 1665, Mauritshuis. The header and contact seal share the transparent favicon (`public/favicon.svg`), which embeds a clipped copy of the [500 × 585 public-domain reproduction](https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Meisje_met_de_parel.jpg/500px-Meisje_met_de_parel.jpg) saved as `public/images/vermeer-pearl.jpg`.

## Museum plates

The plate images under `public/images/` are WebP cutouts from public-domain reproductions. The outline of each detail was traced by hand and exported with a transparent background. No generated replacements or generative enlargement were used for the plates. The site draws its own live ASCII from the transparent pieces. The social image is a browser capture of the hero.

- **Jacques Louis David, [The Death of Socrates](https://www.metmuseum.org/art/collection/search/436105), 1787.** The Metropolitan Museum of Art, accession 31.45, Open Access. The [4,000 × 2,663 source](https://images.metmuseum.org/CRDImages/ep/original/DP-13139-001.jpg) supplies `socrates`, `cup` and `crito`. The figure, the arm holding the cup and the seated disciple occupy separate planes. The expanding compass uses a 4,000 px WebP of the [complete painting](src/assets/death-of-socrates.jpg). A traced mesh keeps the red robe, arm and cup together. The [reconstruction notes](docs/ASSET_MANIFEST.md#opening-reconstruction) identify where the shader borrows stone, bedding, wood and floor from the scan as the figure passes.
- **Michelangelo, [The Creation of Adam, detail](https://commons.wikimedia.org/wiki/File:Creation_of_Adam_(Michelangelo)_Detail.jpg).** Wikimedia Commons, public domain. The 1,400 × 1,047 detail supplies `adam` and `creator`. The journal uses a mirrored detail of the latter as a manicule.
- **Andreas Cellarius, [Harmonia Macrocosmica](https://publicdomainreview.org/collection/the-celestial-atlas-of-andreas-cellarius-1660/), 1660.** The [Copernican system](src/assets/cellarius.jpg) comes from the Glen McLaughlin collection, Stanford Libraries, via The Public Domain Review, Public Domain Mark. The former Relay overlay is archived and no longer served. The notched paper edge, registration marks and flute guides are original SVG and CSS drawings.
- **Albrecht Dürer, [Melencolia I](https://www.metmuseum.org/art/collection/search/336228), 1514.** The Metropolitan Museum of Art, public domain. The dividers and the seated figure share one [source impression](src/assets/melencolia.jpg). The browser aligns the two tips with a character cell, reveals the full print and sets a grayscale copy in the margin. Compact layouts show a circular detail.
- **Raphael, [The School of Athens](https://commons.wikimedia.org/wiki/File:The_School_of_Athens_by_Raffaello_Sanzio_da_Urbino.jpg), 1509–1511.** Wikimedia Commons, reproduction by Wilfredor, CC0. The [limestone texture](src/assets/athens-steps.png) was generated with OpenAI ImageGen for stone revealed behind the foreground figures. The [3,840 × 2,677 reproduction](src/assets/school-of-athens.jpg) supplies the study of Socrates at the foot of the Journal, the red and blue hatching and the details `vault`, `assembly` and `philosophers`. The architectural shell, the audience and the two central figures are independently framed. The perspective diagram is original SVG. The final pen strokes follow the painted hands and use the measured position of the Contact title. The moving hall projects the same composition onto the vaults, steps and floor. Astro supplies 2,560 and 3,840 px WebP variants for different drawing buffer sizes. Codex traced the seated writer and the foreground scholars and continued small patches of fabric, stone and tile behind them. See the [reconstruction notes](docs/ASSET_MANIFEST.md#hall-reconstruction).

## Portfolio plates

Johannes Vermeer, [View of Delft](https://commons.wikimedia.org/wiki/File:View_of_Delft,_by_Johannes_Vermeer.jpg), c. 1660–61, Mauritshuis, public domain, and [A Lady Writing](https://commons.wikimedia.org/wiki/File:Johannes_Vermeer,_A_Lady_Writing,_c._1665,_NGA_46437.jpg), c. 1665, National Gallery of Art, Washington, CC0. Both reproductions come from Wikimedia Commons. The local JPEGs are 1,800 pixels wide. Astro delivers 1,440 px WebPs. The second painting is cropped vertically around the sitter and her pen. The route, correction and registration marks are original SVG overlays.

- Relay uses an original SVG with public-domain coastlines from [Natural Earth](https://www.naturalearthdata.com/), from the world map bundled with QGIS.
- Strata is an original SVG drawing of database layers.
- The Compass Mark uses a browser capture of the opening painting and the site’s own ASCII renderer. The [project plate](public/images/compass-plate.webp) is a 1,440 × 1,080 WebP. The [sharing image](public/images/compass-mark.jpg) is a separate 1,200 × 630 JPEG with the title. Both use the still composition. See the [export steps](README.md#replacing-the-draft-content).

## Archived sample project imagery

The old project covers and smaller variants are preserved under `src/assets/previous-covers/` outside the public site. Field Studies and Forma were made with ImageGen. Resonance used original geometry.

## field-studies.webp

A full-bleed, richly colored analog landscape photograph for the cover of a high-end independent nature journal, landscape 4:3 composition. Close low perspective from an alpine meadow in windy early morning in the Italian Dolomites. Tiny white wildflowers amongst sinuous olive grasses in the foreground, blurred with movement, a winding faint path into velvety deep green rolling hills, layers of pale majestic jagged mountain crags emerge through mist and clouds in soft warm afternoon backlight. Grainy finely detailed 35mm editorial photography, the trees are distant. Misty cream sky fills upper quarter. Dark foreground. Subdued yellow green and deep moss-green tones, cinematic contrast, like a Cereal magazine photograph. Absolutely no typography, no people, no houses, no objects, no frame.

## forma.webp

A premium architectural editorial photograph, 4:3 landscape. A single monumental, abstract sculptural building in a sunlit, perfectly clear pale warm powder-blue sky. Low angle, cropped upward. Large interlocking terracotta red concrete monolithic curved walls, a single dramatic semicircular arch cut out, a rectilinear cantilever and long deep geometric shadows. Related to the quiet geometry of Luis Barragan and minimalist Italian modernism. Rough clay red plaster texture and rust orange sunlit edges. Building fills lower 70 percent and the right side, negative space of open pale sky upper left. Strong graphic composition in warm afternoon sunlight. Authentic fine-grained art print film, realistic editorial architectural photography. NO people, plants, cars, type, lettering or graphics.
