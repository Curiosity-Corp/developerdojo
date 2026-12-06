# developerdojo

_Last verified: 2026-12-06._

Source of developerdojo.org, a free training academy run by Curiosity Research Corporation. GitLab `Curiosity-Corp/developerdojo` is the source of truth; default branch `master`.

Fleet standards and ownership rules are not copied here; the role pack your session launched with carries them.

## Commands

- `npm ci` once, then `npm run dev` for a local preview on port 4321.
- Fast loop: `npm run check` and `npm test`. Gate of record is the MR pipeline in `.gitlab-ci.yml` (check, test, build, e2e, links); a local pass is not proof.

## Publishing

- Never push to the GitHub `gh-pages` branch. Master CI publishes the built `dist/` there, and nightly at 02:00 UTC.

## Traps

- Pathway jobs (`*_pathway`) re-run each `public/examples/<pathway>/tools/` script and fail if output differs from the committed `generated/` folder. Change a script and regenerate its output in the same MR.
- `src/data/taxonomy-lock.json` is append-only. Add identifiers with `npm run taxonomy:lock`, never by hand.
- Never remove a name from `scripts/published-names-denylist.txt`. A hit means removing the name from the page.
- `dist/` must contain `CNAME` and `.nojekyll`; the build checks both.
- The stable URLs in `docs/track-urls.md` are linked from other sites. Do not move them.
- No backend, trackers, CDN, or runtime calls to other hosts. Fonts are self-hosted and icons are inlined at build.

## Layout

- `src/content/library/` lessons and program pages (`*.md`).
- `src/content/resources/` free courses (`*.yaml`); `src/content/tracks/` track pages; schemas in `src/lib/schemas.ts`.
- `tests/` Vitest; `e2e/` Playwright with axe; `scripts/` checks and build helpers.

## Decisions that bind

- `docs/decisions/0001-ai-assisted-planning-and-role-terminology.md`
- `docs/decisions/0002-demo-and-dev-preview-branches.md`

## Where the rules are

- Editing a page: `CONTRIBUTING.md`. Writing rules: `docs/style-guide.md`.
- Maintainer handbook `docs/handbook.md`: §2 build and publish, §9 red pipeline, §10 handing content to an AI agent, §11 what never to publish.
- What is next: `ROADMAP.md`.
