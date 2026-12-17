# The Compass Mark · Project handoff

Read [AGENTS.md](AGENTS.md) and the five project notes it links before editing. Feby usually discusses the project in Indonesian. Keep the portfolio in English. The goal is a cinematic journey through paintings with room for long scroll sequences and quiet reading pauses.

## Where to resume

[The conversation](docs/evidence/conversation/README.md) supersedes the R3 floor crossing and R4 sky sequence in 06.3–08.2. [The delivery study](docs/evidence/delivery/README.md) replaces the R4 clock and R2 paper feed. The two sketches reflect the current sample roles. Review them when those roles change.

Phases 1–6 and the [ASCII transition](docs/evidence/ascii-transition/README.md) are implemented. For the creative revisions, read the [cinematic audit](docs/CINEMATIC_AUDIT.md) and [revision plan](docs/IMPLEMENTATION_PLAN.md#cinematic-revisions). [R1](docs/evidence/r1/README.md), [R2](docs/evidence/r2/README.md), [R3](docs/evidence/r3/README.md) and [R4](docs/evidence/r4/README.md) are complete locally. The next checks need a physical GPU, trackpad and phone. The [R4 handoff](docs/R4_HANDOFF.md) is archived. Keep the choice and ordering of projects flexible. Check `git status --short` before editing and preserve untracked work.

## Historical notes from phase 2

At handoff, HEAD was `27af27e` (Lenis). The phase 2 work, artwork, tests and planning documents were in the working tree, including untracked files. A clean checkout of that commit lacks the new work.

- [Implementation plan](docs/IMPLEMENTATION_PLAN.md) tracks progress. [Phase 2 evidence](docs/evidence/phase-2/README.md) includes the three rendering paths, registration points, screenshots and test limits. The previous build produced 13 pages and 58 Playwright cases passed. GPU checks used SwiftShader.
- [Hero.astro](src/components/sections/Hero.astro) holds the compass window. [painting.ts](src/scripts/motion/painting.ts) manages loading, measured progress, fallback and cleanup on the existing GSAP ticker. [david.ts](src/scripts/scene/david.ts) draws one textured plane. The camera still stays inside the compass.
- When asked to implement phase 3, start with the [first two asset tasks](docs/ASSET_MANIFEST.md#preparation-queue) and scenes 01.1–02.3. Preserve the opening pose. Separate the near figure and cup, prepare the surfaces they uncover and match the space above the cup to Michelangelo’s fingertips. Check the short landscape crop under the header. Review Home → About in both directions before extending the other chapters.
- Follow [README.md](README.md#preview-and-test) for setup. Update the [work log](docs/IMPLEMENTATION_PLAN.md#work-log) with changes, evidence and open questions at the end of the session.
