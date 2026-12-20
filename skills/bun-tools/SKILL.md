---
name: bun-tools
description: "Bun's built-in developer tooling CLI: `bun check` (TypeScript 7.1 type checker with incremental builds, `--no-follow-imports`, `--aot`, `--check` before run/test/build), `bun lint` (built-in linter with 1,048 rules, ESLint/oxlint config compatibility, `--type-aware`, `--fix`, `--staged`), `bun fmt` (Prettier-compatible formatter, `--check`, `--staged`, sort plugins), `bun repl`, `bun create`, `bun init`, `bun upgrade`, and version/help flags. Use when type checking without installing `typescript`, linting without ESLint/oxlint, formatting without Prettier, finding a lint rule (`--explain`), scaffolding a project (`bun init`, `bun create`), using the REPL, or upgrading Bun."
---

# Bun built-in tools

Bun's zero-install developer tools: `bun check` type checker, `bun lint`, `bun fmt`, the REPL, project scaffolding and CLI self-management.

## Rules

- Run `bun check` (alias for `tsc --noEmit`) — no `typescript` package needed; add `@types/bun` and `"types": ["bun"]` for Bun globals.
- If package.json defines a `check`, `lint` or `fmt` script, `bun check`/`lint`/`fmt` runs that script instead; pass `--no-script` to force the built-in tool.
- Enable incremental type checks with `bun check -i` and gitignore `*.tsbuildinfo`; pass `--force` when results are untrusted.
- Use `bun check --no-follow-imports <files>` to check only the files you name, and `bun --check` / `bun test --check` / `bun build --check` to gate execution.
- Use `bun check -p <dir>`, `-b` and `bun check .` in monorepos; referenced projects do not need to be built first.
- Lint with `bun lint` (`--fix`, `--staged`, `--changed`, `--type-aware`); existing `eslint.config.*`, `.eslintrc.*`, `.oxlintrc.json` and `oxlint.config.ts` are read automatically.
- Format with `bun fmt` (writes) or `bun fmt --check` (CI); config comes from prettier/oxfmt config files, `.editorconfig` and bunfig `[fmt]`.
- Discover schema: `bun lint --rules`, `bun lint --explain <rule>`, `bun lint --help --all`, `bun fmt --help --all`; config keys live in bun-config.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [bun check type checker](references/type-check.md) — When type checking TypeScript with `bun check` (the built-in tsc replacement), choosing checker flags, incremental builds, monorepo projects, or gating `bun run`/`bun test`/`bun build` with `--check`.
- [bun lint](references/lint.md) — When linting with `bun lint`: choosing rules, fixing problems, type-aware rules, reading ESLint/oxlint configs, formatting output, linting staged/changed files, or migrating from ESLint/oxlint.
- [bun fmt](references/format.md) — When formatting with `bun fmt`: CI `--check`, Prettier/oxfmt/editorconfig options, sort plugins, stdin, ignore files, formatting staged or changed files, or migrating from Prettier/oxfmt.
- [REPL, scaffolding, upgrade & CLI flags](references/cli-utilities.md) — When using `bun repl`, `bun create`, `bun init`, `bun upgrade`, or discovering CLI help/version flags.

## Related skills

- `bun-config` (see-also) — bunfig.toml `[lint]`/`[fmt]` sections, tsconfig.json options and env vars like `AGENT`.
- `bun-package-manager` (see-also) — `bun init`/`bun create` run `bun install`; `bun pm` is a separate command tree.
- `bun-run` (see-also) — `bun --check`/`--watch`/`--hot` gate and rerun scripts; `bun repl` shares the `bun run` help output.
- `bun-build` (see-also) — `bun build --check` type-checks entrypoints; `bun build --help` documents build flags.
- `bun-compile` (see-also) — `bun check --aot` reports errors that `bun compile` would report.
