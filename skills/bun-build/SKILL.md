---
name: bun-build
description: "Bun's bundler CLI and `Bun.build` API: entrypoints, outputs, targets and formats, splitting, minification, sourcemaps, define/env, externals, naming, loaders (`--loader` and import attributes), import phases, plugins, esbuild migration, macros and `Bun.Transpiler`. Use when bundling JS/TS/JSX/CSS/HTML for browser, Bun or Node, writing a Bun plugin, debugging `Bun.build` errors or logs, migrating esbuild flags, configuring `--define`/`--env`, `--minify`, `--splitting`, `--sourcemap`, or generating types with `--check`/`--dts`/`--library`."
---

# Bun bundler and Bun.build API

Bun's native bundler: `bun build` CLI, Bun.build JavaScript API, options, loaders, plugins, macros and the transpiler.

## Rules

- Bun bundles by default; use `--no-bundle` for per-file transpile. CLI defaults: target browser (node when format=cjs), format esm, and explicit `--outdir`/`--outfile`.
- 1.5 `bun build` defaults to production NODE_ENV even with `--watch`; minification is opt-in unless `--production` or `--minify`; pass `--development` for dev builds.
- Use `Bun.build()` for virtual `files`, plugins, `throw: false` and in-memory outputs; it rejects with AggregateError by default, so inspect `logs` when success is false.
- Plugins (`onStart`, `onResolve`, `onLoad`, `onEnd`, `onDispose`, `onBeforeParse`) work through Bun.build or runtime `Bun.plugin()`; `bun build` CLI has no plugin flag.
- Configure loaders with `loader: { '.ext': 'loader' }` or `--loader .ext:loader`; import attributes (`with { type: 'text' }`) select loaders in bun run/test/build.
- For publishable libraries use `bun build --library` (implies `--dts`, outputs JS/.d.ts/.aot.ts/package.json); `dts` cannot combine with `compile`.
- `--define`/`define` takes code/JSON values, `--env=inline|PREFIX_*` inlines process.env refs; `--define` wins over `--env`.
- For single-file executables, AOT compilation, `--compile` flags, embedding assets and cross-compiling, see bun-compile.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [CLI, Bun.build API, outputs and library builds](references/cli-api.md) — Calling `bun build` or `Bun.build`, handling entrypoints, virtual files, outputs/errors, formats, targets, build mode, `--bytecode`, `--metafile`, `--check`, `--dts` or `--library`.
- [Bundler options and optimization](references/options.md) — Tuning splitting/minification/sourcemaps, define/env, externals, naming, tree shaking, feature flags, bytecode or React Compiler output.
- [Loaders, CSS and import phases](references/loaders.md) — Configuring `loader`/`--loader` or import attributes, using JSON/YAML/XML/text/binary/base64/dataurl/empty/copy/file/napi/sqlite/html/css loaders, or `import source` and `import defer`.
- [Plugins, macros and the transpiler](references/plugins.md) — Writing runtime or bundler plugins (`onStart`/`onResolve`/`onLoad`/`onEnd`/`onDispose`/`onBeforeParse`), migrating from esbuild, using macros, or calling `Bun.Transpiler`.

## Related skills

- `bun-config` (see-also) — bunfig.toml, .env loading and tsconfig/package.json resolution rules affect builds and env inlining.
- `bun-compile` (see-also) — bun build --compile and bun compile extend these bundler options with executables, trimming and AOT.
- `bun-frontend` (see-also) — HTML dev-server pipeline, cssTarget and React Fast Refresh are documented in bun-frontend.
- `bun-tools` (see-also) — `bun check` type checking details and editor/tooling workflows.
- `bun-run` (see-also) — bun run executes built output and supports feature flags and macros at runtime.
