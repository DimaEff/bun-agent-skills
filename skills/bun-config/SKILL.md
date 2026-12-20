---
name: bun-config
description: "Configure Bun projects through `bunfig.toml` and environment variables: global vs local config, `preload`/`jsx`/`loader`/`[serve.static]`, `[test]`, `[lint]`, `[fmt]`, `[install]`, `[run]`, `.env` precedence, `--env-file`/`--no-env-file`, color/telemetry/transpiler-cache settings, and package cache or run options. Use when editing bunfig.toml, setting `[install]`/`[test]`/`[lint]`/`[fmt]`/`[run]` keys, debugging `.env` or `--env-file` loading, configuring `NO_COLOR`/`DO_NOT_TRACK`/`BUN_OPTIONS`/`BUN_INSTALL_CACHE_DIR`, or checking which Bun config key, default, or environment variable applies."
---

# Bun configuration & environment

Bun configuration: bunfig.toml sections, .env precedence, Bun environment variables, and project settings for test, lint, fmt, install, and run.

## Rules

- Local `bunfig.toml` lives at project root; global `.bunfig.toml` in `$HOME` or `$XDG_CONFIG_HOME` is read only by package manager commands. Local keys override global, and CLI flags override both.
- `--config=<path>` selects a specific bunfig; with `bun --config=<path> lint` or `fmt`, most relative patterns resolve from cwd instead of the config file.
- `[run]` ignores global bunfig; `lint` and `fmt` use the nearest bunfig containing their section, and unknown keys or rules exit code 2.
- `.env` precedence is `.env`, `.env.<NODE_ENV>`, `.env.local`, `.env.<NODE_ENV>.local`; `--env-file` replaces defaults, while `--no-env-file` or `env = false` disables automatic loading.
- When Bun is invoked as `node` (`--bun` or symlink), automatic `.env` loading is off; `bun test` sets NODE_ENV=test and loads `.env.test`, skipping `.env.local`.
- Relative paths: bunfig paths resolve from the bunfig file, CLI flags from cwd, and relative `BUN_INSTALL_CACHE_DIR` from project root; `~/` expands home.
- For command behavior, flags, and workflows use bun-run, bun-test, bun-tools, and bun-package-manager; this skill covers their bunfig sections and env vars.
- Be deliberate with production flags: `[install] production = true` freezes the lockfile so add/remove/update fail, and `[lint]/[fmt]` typos stop commands with exit code 2.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [bunfig.toml discovery & runtime settings](references/bunfig.md) — Use for local vs global bunfig, `--config`, preload/jsx/loader/define/logLevel/smol/telemetry/console/port/env, and `[serve.static]` keys.
- [.env files & environment variables](references/env.md) — Use for `.env` precedence and syntax, `--env-file`/`--no-env-file`, NODE_ENV behavior, color/telemetry/tls/network env vars, `BUN_RUNTIME_TRANSPILER_CACHE_PATH`, and PORT knobs.
- [Test, lint & formatter config](references/test-lint-fmt.md) — Use for `[test]` discovery/coverage/reporters/DOM/Vitest compatibility, `[lint]` rules/plugins/categories/overrides/type-aware settings, and `[fmt]` style/sort/override options.
- [Package manager & run config](references/install-run.md) — Use for `[install]` dependency, lockfile, registry, cache, linker, hoist, security, and minimumReleaseAge keys plus `[run]` script runner settings and install env vars.

## Related skills

- `bun-run` (see-also) — `bun run`/`bun` flags and script execution; `[run]`, `[install].auto`, and `[install].prefer` configure its defaults.
- `bun-test` (see-also) — `bun test` behavior, reporters, coverage, and DOM environments configured by `[test]`.
- `bun-tools` (see-also) — `bun lint`, `bun fmt`, and `bun check` commands configured by `[lint]` and `[fmt]`.
- `bun-package-manager` (see-also) — `bun install`/`bun add` flags, lockfile, trust, and workspace behavior configured by `[install]`.
- `bun-frontend` (see-also) — HTML imports, dev server, and `[serve.static]` plugins/env/sourcemaps/allowedHosts behavior.
