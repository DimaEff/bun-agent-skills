---
name: bun-compile
description: "Bun standalone executable toolchain: `bun build --compile` with cross-compile targets, `Bun.build({ compile })`, asset embedding (`--asset`, `with { type: 'file' }`, `Bun.embeddedFiles`), autoload config flags, Windows flags, bytecode/JIT layout, workers and full-stack HTML executables; experimental AOT `bun compile` with `--trim`, `--no-compile-runtime`, `--explain`, `--aot-harden`, `--aot-order`, `--obfuscate`, `--disallow-code-generation-from-strings`, plus compatibility, types and troubleshooting. Use when compiling a Bun app to a single executable, choosing AOT vs JIT (`--no-aot`), cross-compiling bun-linux-x64/bun-windows-arm64/bun-darwin-arm64, shrinking binaries with `--trim`/`--trim-locales`/`--no-compile-runtime`, embedding files, setting Windows metadata, debugging compiled stack traces or profiles, fixing TS2322/TS100014/ERR_FEATURE_REMOVED errors, or a compiled program behaves differently from `bun run`."
---

# Compiled executables, AOT and --trim

Single-file Bun executables: stable `bun build --compile`, experimental AOT `bun compile`, `--trim`, cross-compile targets, embedded assets, autoload flags, debugging and compatibility.

## Rules

- Choose `bun build --compile` for stable cross-platform executables running on the JIT; choose experimental `bun compile` (short for `bun build --compile --aot`) for machine code with faster startup, lower memory and types used, but host-platform builds only unless `--no-aot`.
- Cross-compile with `--target=bun-<os>-<arch>[-musl]`: bun-linux-x64, bun-linux-arm64, bun-linux-x64-musl, bun-linux-arm64-musl, bun-windows-x64, bun-windows-arm64, bun-darwin-x64, bun-darwin-arm64; segments can be in any order and Windows targets add .exe.
- `bun compile` takes `bun build --compile` flags plus its own (`--no-aot`, `--no-script`); without an entrypoint it uses package.json bin/module/main or index.ts, a package CLI name compiles that tool, and a package.json `"compile"` script runs instead unless `--no-script`.
- Embed files with `--asset <file|dir>` (repeatable) or `with { type: 'file' }` imports; read under `import.meta.dir` via Bun.file/node:fs, list with Bun.embeddedFiles and check Bun.isStandaloneExecutable; there is no `--embed` flag.
- Shrink with `--trim` and inspect decisions with `--explain=trim` (`bun compile --explain` still builds; only `bun check --aot --explain=trim` reports without building); test the built executable because `bun test` runs source and misses ERR_FEATURE_REMOVED; `--no-compile-runtime` shares one Bun runtime instead of trimming.
- AOT executables differ from `bun run`: no breakpoints, built-in objects read-only, code from strings interpreted, dynamic paths and loader hooks not resolved, build-time NODE_ENV=production; read /docs/compiler/compatibility and fall back to `--no-aot`.
- Use `--compile-autoload-dotenv`/`--compile-autoload-bunfig`/`--compile-autoload-tsconfig`/`--compile-autoload-package-json` to control runtime config loading; the executable does not set NODE_ENV, so set NODE_ENV=production when running for .env.production.
- Owned elsewhere: `bun test --aot` (bun-test), `bun run --aot` (bun-run) and `bun check --aot` (bun-tools) run compiled-code checks or tests without an AOT build; use them during development.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [bun compile, AOT flags and shared runtime](references/bun-compile-aot.md) — Using experimental `bun compile` for machine-code executables: `--no-aot`, `--explain`, `--aot-harden`, `--aot-order`, `--no-compile-runtime`, `--obfuscate`, `--compile-inspector`, `--compile-in-place`, `--disallow-code-generation-from-strings`, `--no-compile-function-source`, `--aot-huge-heap`, `--aot` or `--no-script`.
- [Executables, targets, embedding, windows flags and runtime](references/executables.md) — Using `bun build --compile`, cross-compile targets, `compile` options in `Bun.build`, `--asset`/`with { type: 'file' }` embedding, `Bun.embeddedFiles`/`Bun.isStandaloneExecutable`, config autoload flags, Windows metadata flags, macOS codesigning, `BUN_BE_BUN`, `BUN_OPTIONS`, bytecode, code splitting, workers or full-stack HTML executables.
- [Smaller executables: --trim and trim API](references/size-trim.md) — Shrinking compiled executables with `--trim`, reading `--explain=trim`, handling trim blockers or ERR_FEATURE_REMOVED, trimming locales, or configuring `trim` in `Bun.build`.
- [Debugging, compatibility, types, troubleshooting and libraries](references/debugging-compat.md) — Debugging a compiled executable (stack traces, source maps, stored strings, Sentry, crash reports, profiles), checking unsupported features and behavior differences from `bun run`, writing AOT-friendly TypeScript with `int32`, fixing build warnings or runtime errors, or compiling frameworks and publishing typed packages.

## Related skills

- `bun-build` (requires) — Compile builds on bundler flags, loaders, plugins, minify, sourcemap, define and bytecode.
- `bun-config` (see-also) — Autoload flags and .env/bunfig/tsconfig/NODE_ENV behavior control config loading in executables.
- `bun-frontend` (see-also) — Full-stack executables embed frontend HTML/CSS/JS bundles built by the frontend pipeline.
- `bun-tools` (see-also) — `bun check --aot` and `--explain` reports live in bun-tools; `--library`/`--dts` build flags live in bun-build.
- `bun-test` (see-also) — `bun test --aot` compiles tests and imports to test compiled behavior.
