---
name: bun-file-io
description: "Bun file I/O: `Bun.file`/`BunFile`, `Bun.write` (incl. Response/stream streaming), `FileSink`, `Bun.stdin/stdout/stderr`, `Bun.fileURLToPath`/`Bun.pathToFileURL`, `Bun.Glob`, `Bun.Archive` (tar/zip), `Bun.Image`, `Bun.mmap`, `Bun.ArrayBufferSink`, and `with { type: \"file\" }` imports. Use when reading/writing/copying/streaming files, listing directories with globs, creating/extracting zip or tar archives, resizing/converting images, memory-mapping files, or replacing `node:fs`, `fs-extra`, `sharp`, `tar`, `zip`, or `fast-glob`."
---

# Files, globs, archives & images

Bun's native file APIs: lazy BunFile handles, fast Bun.write, incremental writers, globbing, tar/zip archives, and built-in image processing.

## Rules

- Prefer `Bun.file(path)` + Blob readers over `fs.readFile*`; use `node:fs` for `mkdir`, `readdir`, `rm`, `cp`, `watch`.
- Prefer `Bun.write(dest, data)`; pass `{ createPath: false }` when a missing parent must fail, and do not rely on `mode` for string writes in 1.5.0.
- Stream large transfers: `Bun.write(path, response)` or `file.writer()`/FileSink instead of buffering; call `flush()`/`end()` to persist.
- Use `new Bun.Glob(pattern).scan({ cwd })` for recursive matching and `fs.glob` for Node-style pattern arrays/exclude; avoid shelling out to `find`.
- Use `Bun.Archive` for tar.gz/zip (zip is new in 1.5.0) and `Bun.Image` for image work; await `bytes()`/`blob()` before putting an image in a `Response`.
- Anchor paths with `new URL("./asset", import.meta.url)` or `Bun.fileURLToPath`; `with { type: "file" }` yields an absolute path at runtime and a hashed asset path in bundles.
- `Bun.mmap` is live memory: no empty files, and never truncate or delete a mapped file; prefer `Bun.file` for ordinary reads.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [Files, writers & byte streams](references/files-and-writers.md) — Working with Bun.file/BunFile, Bun.write, FileSink, stdin/stdout, mmap, ArrayBufferSink, or file import attributes.
- [Globbing & path conversion](references/glob-and-paths.md) — Scanning directories with patterns, matching paths, using fs.glob compatibility, converting file URLs/paths, or falling back to node:fs.
- [Tar & zip archives](references/archives.md) — Creating, extracting, listing, or reading `.tar`, `.tar.gz`, and `.zip` archives with Bun.Archive, including modes and encrypted zip input.
- [Image processing](references/images.md) — Reading image metadata, resizing/converting/encoding images, generating placeholders, clipboard images, or choosing Bun.Image backends.

## Related skills

- `bun-code` (see-also) — Path anchoring uses `import.meta.url`/`dir`; runtime utilities and stream helpers live there.
- `bun-build` (see-also) — Loaders and `with { type: "file" }` asset hashing/`publicPath` are configured in the bundler.
- `bun-s3` (see-also) — `Bun.write`, `file.writer()` and `Bun.Image.write` interoperate with `S3File` objects.
- `bun-http` (see-also) — `Response(Bun.file)` Range/conditional handling and static routes belong to Bun.serve.
- `bun-node-compatibility` (see-also) — `node:fs`, `node:zlib` and other Node module compatibility status is tracked there.
