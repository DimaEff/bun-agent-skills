---
name: bun-code
description: "Bun runtime utilities on the global `Bun` object and `import.meta`: runtime identity, argv/env, sleep and timing, memory, UUIDs, promise peeking, stream draining, ANSI colors and widths, inspect/deepEquals, hashing, semver, `Bun.diff` unified patches, and TOML/YAML/JSONC/JSON5/JSONL/XML/Markdown parsers. Use when you need `Bun.version`, `Bun.argv`, `Bun.sleep`, `Bun.hash`, `Bun.color`, `Bun.stringWidth`, `Bun.stripANSI`, `Bun.inspect`, `Bun.deepEquals`, `Bun.diff`, `Bun.TOML`, `Bun.YAML`, `Bun.JSONC`, `Bun.JSON5`, `Bun.JSONL`, `Bun.XML`, `Bun.markdown`, `import.meta.dir`, or `import.meta.main`, or want to replace jsdiff, string-width, strip-ansi, js-yaml, TOML/JSON5/XML packages."
---

# Bun runtime essentials

Bun's global runtime utilities: identity, args/env, timing, memory, text, hashing, semver, diff, and built-in config/markup/markdown parsers.

## Rules

- Prefer Bun globals over npm polyfills: `Bun.sleep`, `Bun.hash`, `Bun.color`, `Bun.stringWidth`, `Bun.deepEquals`, `Bun.diff`, and the TOML/YAML/JSON5/XML parsers are built in.
- `Bun.env`, `import.meta.env`, and `process.env` are live aliases; `.env` loading, `--env-file`, and bunfig env settings belong to bun-config.
- `Bun.argv` and `process.argv` are raw arrays; script args start at index 2. `Bun.main` is the entrypoint, not the current module.
- `Bun.password` and `Bun.CryptoHasher` are cryptographic and owned by bun-crypto; `Bun.hash` is fast non-cryptographic hashing only.
- Shell lookup `Bun.which`, `Bun.$`, and subprocesses live in bun-shell; `Bun.file`, stdin/stdout, and file stream helpers live in bun-file-io.
- `Bun.markdown` is marked unstable: GFM is on by default while autolinks and heading ids are off; pass `reactVersion: 18` for React 18.
- `Bun.diff` is new in 1.5.0 and mirrors jsdiff 9 result shapes, but throws for unsupported jsdiff options; bound large inputs with `maxEditLength`.
- For `Bun.serve`, `Bun.build`, and `import.meta.glob`/`import.meta.hot`, use bun-http, bun-build, and bun-frontend respectively.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [Runtime identity, timers, memory, semver & module helpers](references/runtime.md) — Use for Bun.version/revision/argv/env, sleep and timing, UUIDs, semver compare, peek, GC, heap snapshots, import.meta, process/Buffer, module resolution, and stream-to helpers.
- [Colors, terminal text & inspection](references/text.md) — Use for Bun.color, ANSI flags, stringWidth/stripANSI/sliceAnsi/wrapAnsi, escapeHTML, inspect/table, and deepEquals/deepMatch.
- [Bun.diff comparisons and unified patches](references/diff.md) — Use for line/word/char/array diffs, hunks, or creating, parsing, and applying unified diff patches in Bun 1.5+.
- [Built-in config, markup & markdown parsers](references/parsers.md) — Use for Bun.TOML/YAML/JSONC/JSON5/JSONL/XML parse/stringify and Bun.markdown html/render/react/ansi.

## Related skills

- `bun-config` (requires) — bunfig.toml, `.env` loading precedence and `--env-file` behavior behind `Bun.env` and `import.meta.env`.
- `bun-file-io` (see-also) — `Bun.file`, stdin/stdout, mmap, and file-backed stream helpers.
- `bun-frontend` (see-also) — `import.meta.glob` and `import.meta.hot` are frontend/bundler APIs.
- `bun-http` (see-also) — `Bun.serve`, `BunRequest` and HTTP handlers live in bun-http.
- `bun-build` (see-also) — `Bun.build` bundler API and bundling options live in bun-build.
