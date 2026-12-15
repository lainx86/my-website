# The Compass Mark

Feby Syarief’s English software engineering portfolio. The eight parts of the homepage lead to project case studies, a technical journal, a résumé, and personal notes. Astro generates static HTML. Text, links and still images work without JavaScript.

Lenis smooths mouse wheel and trackpad scrolling on devices with a fine pointer. On the homepage it shares the GSAP ticker with the scroll animations. Other pages run Lenis independently. Touch gestures, keyboard navigation and anchor links use browser scrolling. The ASCII button pauses the lettering. Reduced motion disables Lenis and the scroll animations.

## Preview and test

Use Node 24 or 26. Install dependencies with `npm ci` and run `npm run dev`. Use the local URL printed by Astro. Run `npm run check` and `npm run build` to validate and generate `dist/`. Run `npm run preview` to inspect the build.

Install test browsers with `npx playwright install chromium firefox webkit` on a supported system. Run `npm test` after building. Playwright uses port 4339 and includes axe scans. A custom WebKit executable can be supplied via `WEBKIT_PATH`.

## Replacing the draft content

1. Edit `src/profile.ts` for identity, bio, links, skills and roles. The résumé and homepage share these values. For LinkedIn add a public URL to `profile.links`. Replace the sample employers, dates and contributions. Check the personal prose in `src/pages/about.astro`, `now.astro` and `uses.astro` before setting `profile.draft` to false.
2. Replace Relay and Strata in `src/content/work/`. Each Markdown filename produces a route under `/work/`. The homepage and résumé feature the first three by `order`. All entries appear in `/projects/`. Supply a 4:3 cover, its alt text and optional `repo`, `demo` and `docs` links. Set `sample: false` for real projects. Update links in the prose when renaming a slug.
3. Review `src/content/journal/` for the two articles based on the site implementation. The newest two entries appear on the homepage, and the archive is at `/journal/`. Update the colophon and image credits if artwork changes.
4. With the local server running, run `npm run export:portfolio` to regenerate the downloadable résumé from the print view and the Compass Mark cover. Inspect the PDF after changing the résumé. Refresh the social image with `REDUCE=1 node tests/capture.mjs 1200x630 social`. These scripts require Playwright Chromium and default to port 4321. For another port, prefix each command with e.g. `BASE_URL=http://127.0.0.1:4322`.
5. Rebuild before deploying. The PDF and social image are static files under `public/`. They do not refresh during a Vercel build.

## Publishing

Use the Astro preset and static output `dist/`. Preview and production builds allow draft content. The homepage, résumé and affected pages carry `noindex` until their draft or sample flags are cleared. Anyone with a URL can still read published samples and download the PDF. Test with `VERCEL_ENV=production npm run build`. The site derives its canonical URL from Astro or Vercel environment variables.

## Artwork and type

The main plates use public-domain art by Jacques Louis David, Michelangelo, Raphael and Vermeer. See [the image notes](ARTWORK.md) for source links and illustrations. EB Garamond and IBM Plex Mono are served locally through Fontsource with their SIL Open Font License files in `public/fonts/`.
