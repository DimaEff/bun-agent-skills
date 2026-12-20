# bun-agent-skills

Agent skills for writing **Bun-native** code: compact, verified references that
tell your coding agent *what Bun has built in, what it replaces, whether it is
better or worse, and where the docs are*.

- **Full API coverage** of Bun as of the **1.5 line**, split into 26 composable
  skills (`bun-code`, `bun-http`, `bun-sql`, `bun-frontend`, `bun-test`, …).
- **Compact by design**: each `SKILL.md` is a short map + rules; details live
  in `references/*.md` tables (API · what · replaces · better · worse · since · docs).
- **Versioned like Bun**: package `major.minor` mirrors the Bun `major.minor`
  line; `patch` is our own content/CLI counter. `1.5.x` targets Bun 1.5.*.
- **Composable**: skills link to each other with `requires` / `see-also`; the
  CLI auto-installs `requires` dependencies.
- **Installable from GitHub as-is** via `npx skills@latest add DimaEff/bun-agent-skills`, and published to GitHub Packages as `@dimaeff/bun-agent-skills` for the bundled CLI (binary `bun-agent-skills`).
- **Zero runtime dependencies, Bun-native**: the CLI and generator run on Bun
  built-ins, are type-checked with `bun check` and tested with `bun test`.

## Install

### Via the `skills` CLI (GitHub, no registry setup)

The repo uses the standard `skills/<name>/SKILL.md` layout, so it works with
[`vercel-labs/skills`](https://github.com/vercel-labs/skills) directly from
GitHub — no tokens or `.npmrc`:

```sh
# interactive picker / single skill
npx skills@latest add DimaEff/bun-agent-skills
npx skills@latest add DimaEff/bun-agent-skills --skill bun-code -a claude-code

# all 26 skills
npx skills@latest add DimaEff/bun-agent-skills --skill '*' -a claude-code

# backend pack (10 skills)
npx skills@latest add DimaEff/bun-agent-skills -a claude-code \
  -s bun-code bun-config bun-http bun-sqlite bun-sql bun-redis bun-s3 bun-backend bun-test bun-backend-test

# frontend pack (6 skills)
npx skills@latest add DimaEff/bun-agent-skills -a claude-code \
  -s bun-code bun-config bun-frontend bun-build bun-test bun-frontend-test

# SSR only (bun-ssr + its requires: bun-http, bun-build)
npx skills@latest add DimaEff/bun-agent-skills -a claude-code \
  -s bun-ssr bun-http bun-build

# fullstack pack = backend + frontend + bun-ssr (17 skills)
npx skills@latest add DimaEff/bun-agent-skills -a claude-code \
  -s bun-code bun-config bun-http bun-sqlite bun-sql bun-redis bun-s3 bun-backend bun-test bun-backend-test \
     bun-frontend bun-build bun-frontend-test bun-ssr
```

`-s/--skill` accepts space-separated names and glob patterns (`'bun-*-test'`),
and `-a` accepts other agent IDs (`codex`, `cursor`, `opencode`, `'*'` …).

`skills` requires Node >= 22.20; on older Node (or for a Bun-native run) use
`bunx --bun skills@latest add DimaEff/bun-agent-skills …`. Note that the
`skills` CLI installs each skill independently and does not follow `requires`
links — the lists above already include the required dependencies (or use the
CLI below, which resolves them automatically).

### Via this package's CLI (packs, `requires` auto-install)

Published to **GitHub Packages** as `@dimaeff/bun-agent-skills`. GitHub's npm
registry requires authentication even for public packages, so first add a
token (classic PAT with `read:packages`, or `${{ secrets.GITHUB_TOKEN }}` in
Actions) to your `~/.npmrc` or project `.npmrc`:

```ini
@dimaeff:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

```sh
# interactive picker: choose a pack, tweak skills, pick target + scope
bunx @dimaeff/bun-agent-skills

# packs (non-interactive)
bunx @dimaeff/bun-agent-skills add --pack backend --yes      # 10 skills
bunx @dimaeff/bun-agent-skills add --pack frontend --yes     # 6 skills
bunx @dimaeff/bun-agent-skills add --pack fullstack --yes    # backend + frontend + bun-ssr (17 skills)
bunx @dimaeff/bun-agent-skills add --pack all -a claude      # all 26, Claude Code only

# SSR only: there is no "ssr" pack — install bun-ssr by name;
# its requires (bun-http, bun-build) are pulled in automatically
bunx @dimaeff/bun-agent-skills add bun-ssr --yes

# custom picks / global install
bunx @dimaeff/bun-agent-skills add bun-http bun-sql bun-test
bunx @dimaeff/bun-agent-skills add bun-ffi -g                # global (~/.claude/skills, ~/.agents/skills)
```

Or install the CLI itself: `bun add -g @dimaeff/bun-agent-skills` (the binary is
still `bun-agent-skills`). Publishing is automated: pushing a `v*` tag runs
`.github/workflows/publish.yml` (see below).

Skills are copied to:

| `-a` value | Project | Global (`-g`) |
| --- | --- | --- |
| `claude` | `.claude/skills/<skill>/` | `~/.claude/skills/<skill>/` |
| `agents` | `.agents/skills/<skill>/` | `~/.agents/skills/<skill>/` |
| `all` (default) | both | both |

A `skills-lock.json` (v2-compatible) is written next to the project (or
`~/.agents/skills-lock.json` for global installs).

### Commands

| Command | What it does |
| --- | --- |
| `bun-agent-skills` | Interactive picker (pack → skills → target → scope) |
| `bun-agent-skills add [skills…]` | Install skills and/or packs |
| `bun-agent-skills list` | List skills, packs, and what is installed where (`--json` available) |
| `bun-agent-skills remove [skills…]` | Remove installed skills (`--all` removes every installed one) |
| `bun-agent-skills update [skills…]` | Re-install installed skills from this package |

`add` flags: `--pack <backend|frontend|fullstack|all>` (repeatable/comma-separated),
`--all`, `-a/--agent claude|agents|all`, `-g/--global`, `-f/--force`,
`--no-deps`, `--dry-run`, `-y/--yes`, `--cwd <dir>`. Outside a TTY the CLI never
prompts: it requires an explicit selection.

### Also works with existing installers

The repository layout is compatible with the wider skills ecosystem:

- `npx skills@latest add <repo>` / git-based `skills` installers (`skills/<name>/SKILL.md`),
- Claude Code plugins: `.claude-plugin/plugin.json` + `.claude-plugin/marketplace.json`.

## Skills

| Category | Skills |
| --- | --- |
| Core runtime | `bun-code`, `bun-file-io`, `bun-shell`, `bun-net`, `bun-crypto`, `bun-workers`, `bun-ffi`, `bun-web-apis` |
| Backend | `bun-http`, `bun-sqlite`, `bun-sql`, `bun-redis`, `bun-s3`, `bun-backend` |
| Frontend / SSR | `bun-frontend`, `bun-ssr` |
| Build & tooling | `bun-build`, `bun-compile`, `bun-tools`, `bun-config`, `bun-package-manager`, `bun-run` |
| Tests & compatibility | `bun-test`, `bun-frontend-test`, `bun-backend-test`, `bun-node-compatibility` |

### Packs

| Pack | Skills |
| --- | --- |
| `backend` | `bun-code`, `bun-config`, `bun-http`, `bun-sqlite`, `bun-sql`, `bun-redis`, `bun-s3`, `bun-backend`, `bun-test`, `bun-backend-test` |
| `frontend` | `bun-code`, `bun-config`, `bun-frontend`, `bun-build`, `bun-test`, `bun-frontend-test` |
| `fullstack` | union of `backend` + `frontend` + `bun-ssr` |
| `all` | all 26 skills |

Skills not in any pack (`bun-ffi`, `bun-compile`, `bun-tools`,
`bun-package-manager`, `bun-run`) are installed by name or via `--pack all`.

## Skill format

Every skill is generated from the structured catalog in `src/catalog/*.json`:

```
skills/<skill>/
  SKILL.md            # frontmatter (name, description with triggers) + rules + reference map + related skills
  references/<slug>.md # one compact table per topic:
                       # API | What | Replaces | Better | Worse | Since | Docs
```

- `Replaces` lists the Node built-ins (`node:fs`, …) or npm packages/drivers
  (`ioredis`, `@aws-sdk/client-s3`, `fs-extra`, …) that the Bun API can replace,
  or `— (new)` when it is a new capability.
- `Better` / `Worse` are short, factual differences — not marketing. Sometimes
  the honest answer is “no clear win” or “no equivalent feature yet”.
- `Since` is the minimal Bun version (`≤1.4` means it predates the 1.5 line).
- `Docs` points at the exact documentation section.
- `## Related skills` lists `requires` (installed automatically by the CLI) and
  `see-also` links. Each fact lives in exactly one skill; others link to it.

## How the catalog was built

The catalog was researched by a team of agents against primary sources (official
docs at bun.sh/docs, the Bun 1.5 release notes, `bun-types`, and runtime probes
on Bun 1.5.0) and then independently verified: verifiers re-checked each claim
against docs and the local runtime, and wrote corrected/rejected verdicts
(`.research/verified/`). `bun run merge:research` applies those verdicts (plus
dedupe/meta patches in `scripts/catalog-patches.json`) and writes the final
`src/catalog/*.json`.

## Development

```sh
bun check                    # typecheck (bun check; @types/bun is a dev-only dependency)
bun test                     # unit + integration tests (CLI, generator, picker, validator)
bun run merge:research       # rebuild src/catalog/*.json from .research/{raw,verified}
bun run generate             # render skills/ from src/catalog/*.json
bun run generate:check       # fail if skills/ is out of date
bun run mirror:check         # package minor must equal the latest Bun minor (registry)
bun run cli -- --help        # run the CLI from source
```

See `.research/SCHEMA.md` for the catalog data model and research rules.

## Versioning

- `major.minor` of `bun-agent-skills` mirrors the Bun `major.minor` line.
- The `patch` number is independent: it counts our fixes to content and CLI.
- When Bun ships a new minor line, we publish `bun-agent-skills@<line>.0` with
  the updated catalog. `mirror:check` reports when the package line is behind.

## License

MIT
