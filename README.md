# The Compass Mark

Feby Syarief’s English software engineering portfolio. The eight parts of the homepage lead to project case studies, a technical journal, a résumé, and personal notes. Astro generates static HTML. Text, links and still images work without JavaScript.

Lenis smooths mouse wheel and trackpad scrolling on devices with a fine pointer. On the homepage it shares the GSAP ticker with the scroll animations. Other pages run Lenis independently. Touch gestures, keyboard navigation and anchor links use browser scrolling. The ASCII button pauses the lettering. Reduced motion disables Lenis and the scroll animations.

The compass opens into David’s room. A Three.js camera follows the gap above the cup into Michelangelo’s hands. Scroll to read the biography and follow the lapis point to a delivery log, or visit `/#about` to start reading. The homepage prepares the scene after page load when Home or About is in view and motion is enabled. The original prints stay available if graphics initialization fails. See the [implementation plan](docs/IMPLEMENTATION_PLAN.md) for the longer journey.

On desktop, the [harbour and pen](docs/evidence/vermeer/README.md) lead into [Selected works](docs/evidence/book/README.md). Scroll to turn a leaf, use Tab to select a work, or follow its title or plate to read the study. After the last study, [the binding tears and the paper becomes the column](docs/evidence/binding/README.md). Dürer’s dividers measure a character before [the ink forms the Journal heading](docs/evidence/r1/README.md). Jump to `/#experience`, `/#projects` (also `/#work`), `/#skills` or `/#journal`. Narrow screens show a single leaf when it fits. Short screens, reduced motion and JavaScript-free visits keep the works in document order.

The [final sequence](docs/evidence/conversation/README.md) follows the name in *When Socrates Disappeared* into Raphael’s hall. Visit `/#interlude` to see Socrates counting on his fingers. Scroll out to the full gathering, then in to Plato and Aristotle. As the fresco breaks into binary digits, a blue point travels from the open palm to the final period. Both rooms share a Three.js camera. Scroll up to reverse the transition or use `/#contact` to skip directly to the links.

## Preview and test

Use Node 24 or 26. Install dependencies with `npm ci` and run `npm run dev`. Use the local URL printed by Astro. Run `npm run check` and `npm run build` to validate and generate `dist/`. Run `npm run preview` to inspect the build.

Install test browsers with `npx playwright install chromium firefox webkit` on a supported system. Run `npm test` after building. Playwright uses port 4339 and includes axe scans. A custom WebKit executable can be supplied via `WEBKIT_PATH`.

Run `npm test -- painting.chromium --workers=1` to isolate the graphics tests. They use Chromium with SwiftShader and require Vulkan support for the WebGPU case. Each successful run writes comparison frames to `test-results/`. Compare the [compass study](docs/evidence/phase-2/README.md) with the [Home and About prototype](docs/evidence/phase-3/README.md) for reference views and test limits.

For the [whole-site review](docs/evidence/phase-6/README.md), start a production preview and run `BASE_URL=http://127.0.0.1:4321 node tests/review.mjs test-results/review` separately from the browser suite. Match the preview port. The script uses Chromium with SwiftShader and forced WebGL 2. It saves chapter captures and `metrics.json` for three viewports. Copy them before another Playwright run clears `test-results/`. For individual captures, `node tests/capture.mjs 1440x900 about journal contact` follows the reading positions. Use a suffix such as `interlude+900` to measure from the top of a section in CSS pixels.

## Replacing the draft content

1. Edit `src/profile.ts` for identity, bio, links, skills and roles. The résumé and homepage share these values. For LinkedIn add a public URL to `profile.links`. Replace the sample employers, dates and contributions. Check the personal prose in `src/pages/about.astro`, `now.astro` and `uses.astro` before setting `profile.draft` to false.
2. Replace Relay and Strata in `src/content/work/`. Each Markdown filename produces a route under `/work/`. The homepage book gives every project one spread, sorted by ascending `order` and then filename. Set `selected: false` in the front matter to keep an entry in `/projects/` and at its direct URL while leaving it out of the book. Omitting the flag includes it. The résumé still takes the first three by `order` independently. A new project gets the preview and column transitions from the shared frame. The three current studies are optional illustrations keyed to their Markdown filenames. Use a fresh filename for a different project. Supply a 4:3 cover, its alt text and optional `repo`, `demo` and `docs` links. Set `sample: false` for real projects. Update links in the prose when renaming a slug.
3. Review `src/content/journal/` for the two articles based on the site implementation. The newest two entries appear on the homepage, and the archive is at `/journal/`. Update the colophon and image credits if artwork changes.
4. With the local server running, run `npm run export:portfolio` to regenerate the downloadable résumé from the print view and the Compass Mark cover. Inspect the PDF after changing the résumé. Refresh the social image with `REDUCE=1 node tests/capture.mjs 1200x630 social`. These scripts require Playwright Chromium and default to port 4321. For another port, prefix each command with e.g. `BASE_URL=http://127.0.0.1:4322`.
5. Rebuild before deploying. The PDF and social image are static files under `public/`. They do not refresh during a Vercel build.

## Publishing

Use the Astro preset and static output `dist/`. Preview and production builds allow draft content. The homepage, résumé and affected pages carry `noindex` until their draft or sample flags are cleared. Anyone with a URL can still read published samples and download the PDF. Test with `VERCEL_ENV=production npm run build`. The site derives its canonical URL from Astro or Vercel environment variables.

## Artwork and type

The main plates use public-domain art by Jacques Louis David, Michelangelo, Cellarius, Dürer, Raphael and Vermeer. See [the image notes](ARTWORK.md) for source links and illustrations. EB Garamond and IBM Plex Mono are served locally through Fontsource with their SIL Open Font License files in `public/fonts/`.
