---
name: bun-frontend
description: "Bun's HTML dev server, hot reloading (`import.meta.hot`), asset/CSS imports, `import.meta.glob`, Tailwind and JSX/TS loading. Use when running `bun ./index.html`, configuring HTML dev-server plugins or env inlining, writing HMR accept/dispose handlers, importing CSS or assets in frontend code, using import query suffixes, targeting browsers with cssTarget, building HTML for production, or producing standalone single-file HTML."
---

# Bun frontend dev server and assets

Bun's HTML-first frontend dev server, HMR API and asset/CSS pipeline, from development to production builds.

## Rules

- Start a frontend with `bun ./index.html` (zero-config dev server + HMR); build with `bun build ./index.html --minify --outdir=dist`.
- Guard HMR code with direct `import.meta.hot.<API>` calls inside `if (import.meta.hot)` so production drops it; aliasing defeats tree-shaking.
- `import.meta.glob` patterns must be string literals; use `eager`, `import`, `query`, `base`, `exhaustive` options; new files are not picked up by watch/HMR without a caller change.
- Query suffixes (`?raw`, `?url`, `?inline`, `?worker`, `?init`) are runtime features of bun run/test; `bun build` reports an error for them — use loaders/import attributes instead.
- Inline browser env explicitly: `[serve.static] env = "PUBLIC_*"` (or `--env=PUBLIC_*` for builds); only literal `process.env.FOO` is replaced and no BUN_PUBLIC_* prefix is built in. In the dev server 1.5.0 only `import.meta.env.MODE` is inlined — other `import.meta.env.FOO` reads hit a missing env object.
- Plugins for the dev server go in bunfig `[serve.static] plugins` (e.g. `bun-plugin-tailwind`) or Bun.build's `plugins`; `bun build` CLI has no plugin flag.
- Tailwind: `bun add tailwindcss bun-plugin-tailwind`, add the plugin to `[serve.static]`, then use `<link rel="stylesheet" href="tailwindcss">` or `@import "tailwindcss"`.
- For server-rendered HTML routes, `Bun.serve` dev features and allowedHosts, see bun-ssr; for underlying bundler options see bun-build.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [HTML dev server and production builds](references/dev-server.md) — Running or building an HTML entrypoint, multi-page apps, streaming browser console logs, binding the host, or producing standalone HTML.
- [Hot reloading and React Fast Refresh](references/hmr.md) — Writing `import.meta.hot` accept/data/dispose/prune handlers, subscribing to HMR events, or enabling React Fast Refresh.
- [Imports, assets, CSS and JSX](references/imports-assets.md) — Using `import.meta.glob`, query suffixes, CSS transpiling/modules/targets, Tailwind, or JSX and TS loading.
- [Dev-server env and framework tooling](references/config-plugins.md) — Open when using `import.meta.env` in the dev server or running Vite with Bun; `[serve.static]` plugins/env keys live in bun-config.

## Related skills

- `bun-build` (requires) — HTML builds use Bun.build/bun build options (minify, splitting, cssTarget, plugins, loaders).
- `bun-config` (see-also) — [serve.static] plugins, env, cssTarget and allowedHosts live in bunfig.toml.
- `bun-ssr` (see-also) — Full-stack Bun.serve HTML routes, development mode and allowedHosts are documented there.
- `bun-run` (see-also) — `bun ./index.html` is a bun run form; --watch/--hot and runtime flags live in bun-run.
- `bun-frontend-test` (see-also) — Testing frontend code and DOM components with bun test.
