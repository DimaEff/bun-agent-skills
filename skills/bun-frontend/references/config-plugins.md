# Dev-server env and framework tooling

> Reference for `bun-frontend`. Open when using `import.meta.env` in the dev server or running Vite with Bun; `[serve.static]` plugins/env keys live in bun-config.

| API | What | Replaces | Better | Worse | Since | Docs |
| --- | --- | --- | --- | --- | --- | --- |
| `import.meta.env.FOO (dev server)` | Dev server inlines only `import.meta.env.MODE`; `.env.FOO` reads hit an undefined `env`; `bun build` ignores it. | `vite import.meta.env` | Vite-style env access in dev; a `define` for `import.meta.env` takes priority over the env option. | In 1.5.0 dev server `import.meta.env.FOO` reads a missing `env` object and throws; only MODE is inlined; `bun build` ignores it. | ≤1.4 | [docs](https://bun.sh/docs/bundler/html-static#inline-environment-variables) |
| `bunx --bun vite` | Run Vite's CLI on Bun's runtime with the `--bun` flag; Vite works with Bun unconfigured. | `node vite CLI` | Keeps an existing Vite project while using Bun as package manager and runtime. | Vite still performs its own transforms and bundling; HTML imports are Bun's lighter alternative. | ≤1.4 | [docs](https://bun.sh/docs/guides/ecosystem/vite) |
