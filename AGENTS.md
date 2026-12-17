# Working on The Compass Mark

This is Feby Syarief’s English software engineering portfolio. The homepage is an art experience. Visitors can also follow direct links to writing, projects and contact details.

## Start here

Before changing the site, read the following project notes. Follow the current user request when it changes the direction.

1. [Art direction](docs/ART_DIRECTION.md) explains the agreed visual language and the role of the paintings.
2. [Storyboard](docs/STORYBOARD.md) defines the proposed camera moves, scroll ranges and reading pauses. Match scene IDs to the [visual PDF](docs/The-Compass-Mark-Storyboard.pdf).
3. [Technical architecture](docs/TECHNICAL_ARCHITECTURE.md) distinguishes the running Astro site from the proposed Three.js implementation.
4. [Asset manifest](docs/ASSET_MANIFEST.md) identifies local artwork, rights records and missing layers.
5. [Implementation plan](docs/IMPLEMENTATION_PLAN.md) records progress, dependencies and the next testable change.

Check the working tree and relevant source before editing. Preserve work already present. Keep the scope of a planning request to documentation. The roadmap describes future work and does not authorize a release.

## Preserve the experience

- Keep the public text in English. Read [src/profile.ts](src/profile.ts) and the content collections before changing copy. Preserve sample labels and draft metadata until Feby supplies replacements or confirms the content.
- Keep the eight section IDs, the legacy `#work` link, keyboard navigation, the ASCII control and direct access to Contact. Avoid repeated calls to action and decorative rules between sections.
- Keep the transparent Vermeer portrait for the favicon, masthead and contact seal. Record the source and treatment of any new artwork in the manifest and update public credits when it ships.
- Keep text and links usable with JavaScript disabled. Respect live reduced-motion changes and native touch input. Use the existing homepage scroll driver when extending animation.

## Verify and hand off

Use [README.md](README.md) for setup, preview, exports and publishing. For site changes, run `npm run check`, `npm run build` and relevant Playwright tests against the fresh build. For motion work include forward and reverse scroll, direct hashes, resizing, touch, keyboard and reduced motion. Record which rendering paths actually ran.

For documentation edits check links, scene ranges, totals and file references. Keep changes to creative intent, scene timing, assets, engineering and progress in their respective documents. If a revision diverges from the PDF, note the difference in the storyboard until the PDF catches up. End a work session with a clear account of what changed, what was verified and what remains uncertain.
