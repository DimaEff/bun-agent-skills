---
name: bun-package-manager
description: "Bun's npm-compatible package manager CLI: `bun install`/`add`/`remove`/`update`, `bun ci`, `bun link`, `bun patch`, `bun dedupe`, `bun prune`, `bun audit`, `bun outdated`, `bun why`, `bun info`, `bun publish`, `bun pm *` utilities and `bunx`. Covers text `bun.lock`, lockfile migration from npm/Yarn/pnpm, workspaces and `catalog:`, `trustedDependencies` and lifecycle scripts, `minimumReleaseAge`, `overrides`, peer dependencies, `.npmrc`/registry auth and linkers. Use when installing or adding packages, editing bun.lock, fixing install errors (`--frozen-lockfile`, peer dependency warnings, untrusted postinstall), migrating yarn.lock/pnpm-lock.yaml/package-lock.json, publishing to npm, auditing vulnerabilities, or running CLIs with bunx."
---

# Bun package manager

Bun's built-in npm-compatible package manager: install/add/remove/update, text bun.lock, workspaces and catalogs, audits, publishing and bunx.

## Rules

- Commit text `bun.lock`; in CI run `bun ci` or `bun install --frozen-lockfile` — Bun never enables frozen lockfile automatically.
- Add with `bun add` (`-d` dev, `--optional`/`--peer` groups, `--exact` pin, `--filter` workspaces); remove with `bun remove`.
- Dependency lifecycle scripts don't run until trusted: inspect `bun pm untrusted`, then `bun pm trust <pkg>` or `trustedDependencies`.
- Bun converts package-lock.json/yarn.lock/pnpm-lock.yaml only when no bun.lock exists; preview with `bun pm migrate --dry-run` first.
- Default linker is hoisted for new single packages and isolated for new workspaces; force with `bun install --linker=isolated|hoisted`.
- Block brand-new releases with `bun install --minimum-release-age <seconds>` or `minimumReleaseAge` in bunfig.toml.
- Use `bun update` to stay inside declared ranges, `bun update --latest` to rewrite them, `bun audit` to check vulnerabilities.
- For bunfig.toml `[install]` keys, env vars, cache dir and `--config` details, see the bun-config skill.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [Install, add, remove, update, patch & bunx](references/install-commands.md) — When choosing the right package manager command or flag to change dependencies, node_modules or local links.
- [Lockfile, workspaces, peer resolution, trust & supply chain](references/resolution-and-security.md) — When editing bun.lock, migrating yarn/pnpm/npm lockfiles, configuring workspaces/catalogs/overrides, or fixing peer, script-trust, registry or cache issues.
- [bun pm utilities, queries & audit](references/pm-utilities-and-queries.md) — When inspecting installed packages, packing, diffing package versions, managing the cache, migrating lockfiles, querying the registry, or auditing vulnerabilities.
- [Publishing packages](references/publish.md) — When publishing to npm, configuring access/tags/OTP/auth, or publishing monorepo workspaces recursively.

## Related skills

- `bun-config` (see-also) — bunfig.toml `[install]` keys, registries, cache dir settings and env vars.
- `bun-run` (see-also) — Runs package.json scripts (`bun run`) and shares the `bun x` alias space.
- `bun-tools` (see-also) — `bun check`, `bun lint`, `bun fmt`, `bun init`, `bun create`, `bun upgrade` live there.
- `bun-node-compatibility` (see-also) — Native addons, npm package compatibility and `--bun` CLI fallback.
