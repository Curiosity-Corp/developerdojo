# Developer Dojo

_Last verified: 2026-12-06._

Source of developerdojo.org, a free training academy (the site names its operator Curiosity Research Corporation). GitLab `Curiosity-Corp/developerdojo` is the source of truth, default branch `master`; the GitHub copy only receives the built site on `gh-pages`.

Owner: Curiosity Corp (cmd-curiosity). Fleet standards are not copied here: `~/.claude/CLAUDE.md` and hypervoid/hyperharness `src/hyperharness/prompts/ownership.md`.

## Commands

- `npm ci`, then `npm run dev` for a preview on http://localhost:4321 (README).
- Scripts in `package.json`: `check`, `test`, `build`, `test:e2e`, `check:links`, `taxonomy:lock`.
- A local pass is a fast loop, not proof. The MR pipeline in `.gitlab-ci.yml` is the gate.

## Pipeline

- `.gitlab-ci.yml` does not use a launch-sequence pipeline: `static-site.yml` was evaluated and rejected (header). Do not "fix" that. It includes two job templates only (#143).
- security, supply-chain: `secret_scan` (gitleaks blocks, Semgrep reports; waivers in `.gitleaks.toml`) and `dependency_audit` (MEDIUM and above, dev packages too; exceptions with an end date in `.trivyignore`). `publish_github_pages` waits for both; the preview jobs (`pages`, `dev_pages`) do not.
- validate: `check`, `test`, and 11 `*_pathway` jobs that rerun `public/examples/<pathway>/tools/` and diff against `generated/`.
- build: `build` asserts `dist/CNAME`, `dist/.nojekyll`, the published-name gate, and the search index.
- e2e: `e2e`, `links`, `external_links`, `stale_resources`, `catalog_lifecycle`. `PRODUCTION_E2E=true` runs only `e2e:production`, which also runs after each `publish_github_pages`.
- deploy: `pages` (protected `demo` → demo.developerdojo.org); `dev_pages` (protected `dev` → project `Curiosity-Corp/developerdojo-dev` → dev.developerdojo.org); `publish_github_pages` (master and the 02:00 UTC nightly → GitHub gh-pages → developerdojo.org).
- The gh-pages workflow is `.gitlab/ci/gh-pages-workflow.yml`, written out by the publish script. Edit it here, never on gh-pages.

## Traps

- Change a pathway tool script and regenerate its output in the same MR.
- `src/data/taxonomy-lock.json` is append-only: add IDs only with `npm run taxonomy:lock`.
- Never remove a name from `scripts/published-names-denylist.txt`; a hit means removing the name from the page.
- URLs in `docs/track-urls.md` are linked from other sites. Do not move them.
- No backend, trackers, CDN, or runtime calls to other hosts. Fonts are self-hosted; icons are inlined at build.

## Layout

- `src/content/library/` lessons and program pages; `src/content/resources/` free courses (YAML); `src/content/tracks/` track pages; schemas in `src/lib/schemas.ts`.
- `tests/` Vitest; `e2e/` Playwright with axe; `scripts/` checks and build helpers; `public/examples/` pathway tools and generated output.

## Decisions that bind

- `docs/decisions/0001-ai-assisted-planning-and-role-terminology.md`
- `docs/decisions/0002-demo-and-dev-preview-branches.md`

## Where the rules are

- Editing a page: `CONTRIBUTING.md`. Writing rules: `docs/style-guide.md`.
- Maintainer handbook `docs/handbook.md`: §2 build and publish, §9 red pipeline, §10 AI agent content, §11 what never to publish.
- Next work: `ROADMAP.md`.
