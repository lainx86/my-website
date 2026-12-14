# The Compass Mark

Static Astro portfolio with an English homepage, three case studies and two articles. Uses GSAP, inline SVG and a Canvas 2D glyph atlas. The artwork uses separate, masked details of paintings. Each canvas samples the local colour and opacity once per size, then recomputes the painted areas, glyphs and their positions as the reader scrolls. The pause button stops the ASCII motion. System reduced motion also disables scroll choreography. HTML and still pictures remain usable without JavaScript.

## Local preview

Use Node 24 or 26 and npm. Install locked dependencies with `npm ci`. Run `npm run dev` for the development URL. Run `npm run check` and `npm run build` to validate and generate `dist/`. Run `npm run preview` for a local preview of that build.

Run `npx playwright install chromium firefox webkit` on a supported system, then `npm test` after building. Tests use port 4322 and include axe scans. If using a custom WebKit executable, set `WEBKIT_PATH` to its path. With the dev server on port 4321, `node tests/capture.mjs 1440x900 home about work` saves screenshots under `test-results/`.

## Replacing the samples

1. Edit `src/profile.ts` for the name, bio, email and optional professional links. Check the skill descriptions in `src/components/sections/Skills.astro`. Replace `public/monogram.svg` and set the profile's `sample` flag to false when ready.
2. Replace Markdown entries under `src/content/work/` and `src/content/journal/`. File names become slugs. Keep the existing frontmatter fields, set `sample: false` for real content, and point each project at a finished 4:3 cover. The three project indices and two journal rows are designed for this edition.
3. With the updated site running locally, check the name fit at phone and desktop widths. Refresh the Open Graph image via `node tests/capture.mjs 1200x630 social` and rebuild.

## Vercel

Use the Astro preset and static output `dist/`. For preview builds, sample pages carry a noindex directive. A production build with `VERCEL_ENV=production` stops if the identity or any content entry is still marked as a sample. Keep Vercel's system environment variables enabled. Verify the Preview URL and release the final edition only after approval.

## Artwork and type

The main plates use public-domain works by Jacques Louis David, Michelangelo and Raphael. The column, laurel and Resonance cover use original geometry. See [the image notes](ARTWORK.md) for source links, crops and the two sample project covers.

EB Garamond and IBM Plex Mono are served locally through Fontsource. Their SIL Open Font License files are included under `public/fonts/`.
