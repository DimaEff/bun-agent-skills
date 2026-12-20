# Research schema — bun-agent-skills

We are building a catalog of Bun APIs and tooling for **Bun 1.5.0** (released
2026-12-18; it is the latest release and it is installed locally: `bun --version`
→ `1.5.0`). The catalog drives compact agent skills. Every fact must be
verified against primary sources; speculative or unverifiable claims are dropped.

## Ground rules

- **Project root:** `/Users/dmitrijfominenkov/Desktop/programming/bun-agent-skills`
- **Do not** modify files outside `.research/` (and temp dirs under `/tmp`).
- **Runtime probes:** allowed and encouraged — run `bun -e '...'`, tiny scripts,
  or `bun test` on fixtures in a fresh temp dir (`mktemp -d`). Never mutate the
  project directory from a probe.
- **Network:** read-only (docs, blogs, npm registry, GitHub). No installs into
  the project (except a throwaway dir in `/tmp` if you need to inspect a package).
- **Coverage:** full public Bun API for your assigned skills — everything a
  developer/agent might reach for, not just 1.5 highlights. Tag each entry with
  `since` (use the exact version from release notes when known, otherwise
  `"pre-1.5"`). Give extra weight/mentions to 1.5+ additions in `better`/`what`.
- **Compactness:** every string is short. `what` ≤ ~110 chars, `better`/`worse`
  ≤ ~140 chars each. No paragraphs, no multi-line strings, no markdown headings;
  inline code in backticks is fine. The rendered skill table is one row per entry.
- **Honesty:** `better`/`worse` state factual differences (capability, types,
  deps, features, official benchmark claims). No marketing. If Bun's API is
  mostly a drop-in with no clear win/loss, say so (e.g. `better: ""`,
  `worse: "No X support yet"`). Never invent a limitation or a benefit.
- **Links:** every `docsUrl` must be a real, live URL to the closest matching
  section. Verify with WebFetch before writing it. Prefer
  `https://bun.sh/docs/...` anchors; fall back to
  `https://bun.sh/blog/bun-v1.5#<anchor>` / release-notes pages only for things
  that exist solely in the blog. Never fabricate anchors — if you are unsure of
  an anchor, link the page without a fragment rather than guessing.
- **`replaces`:** short identifiers of what this API replaces — Node built-ins
  (`node:fs`, `fs.readFile`), npm packages (`fs-extra`), or driver/library calls
  (`pg`, `ioredis`, `@aws-sdk/client-s3`, `better-sqlite3`). Empty array `[]`
  means "new capability — replaces nothing in particular".
- **Composition / no duplication:** each fact belongs to exactly one skill
  (see ownership below). Other skills point at it via `related` rather than
  restating it. If an API is touched by your domain only as a pointer, do not
  add an entry for it — add a `related` link instead.

## Primary sources

1. Local runtime: `bun --help`, `bun <subcommand> --help`, `bun -e 'console.log(Object.keys(Bun))'`,
   `bun -e 'console.log(Object.getOwnPropertyNames(Object.getPrototypeOf(...)))'`, `bun --revision`.
2. Local types: `bun` ships types? Check `~/.bun` or fetch `https://unpkg.com/@types/bun/...`
   (repo `oven-sh/bun` → `packages/bun-types`). Use types to confirm signatures.
3. Docs: `https://bun.sh/docs` (API pages: `/docs/api/...`, `/docs/runtime/...`,
   `/docs/bundler/...`, `/docs/test/...`, `/docs/cli/...`, `/docs/guides/...`).
4. Release notes: `https://bun.sh/blog/bun-v1.5` (headline post, anchors per
   feature, tags features with their version), `https://bun.sh/blog/release-notes/bun-v1.5.0`.
5. GitHub: `https://github.com/oven-sh/bun/releases` and the `oven-sh/bun` repo
   (`docs/` directory, `packages/bun-types`).

## Output format — `.research/raw/<skill>.json`

One JSON file per skill, matching `SkillCatalog` in `src/types.ts`:

```json
{
  "skill": "bun-code",
  "title": "Bun runtime essentials",
  "summary": "One sentence.",
  "description": "What this skill covers. Use when <triggers: concrete words, APIs, error messages, tasks>.",
  "guidance": [
    "Short actionable rule (3-8 total).",
    "Another rule."
  ],
  "related": [
    { "skill": "bun-config", "kind": "see-also", "why": "Short reason." }
  ],
  "references": [
    {
      "slug": "utilities",
      "title": "Runtime utilities",
      "when": "One line: when to open this reference.",
      "entries": [
        {
          "id": "bun-code:Bun.sleep",
          "api": "Bun.sleep(ms: number | Date): Promise<void>",
          "what": "Asynchronously sleep for ms or until a Date.",
          "replaces": ["node:timers/promises setTimeout", "sleep-promise"],
          "better": "Built in; accepts a Date; no import needed.",
          "worse": "Promise-only; use Bun.sleepSync for sync sleep.",
          "since": "pre-1.5",
          "docsUrl": "https://bun.sh/docs/api/utils#bun-sleep",
          "tags": ["timer", "async"],
          "status": "stable",
          "evidence": [
            { "type": "docs", "url": "https://bun.sh/docs/api/utils#bun-sleep" },
            { "type": "runtime", "note": "bun -e: typeof Bun.sleep === 'function'" }
          ]
        }
      ]
    }
  ]
}
```

Field notes:
- `id`: `<skill>:<short-name>` — use the API symbol as the short name
  (`Bun.file`, `bun:sqlite:Database`, `cli:--hot`). Unique across the catalog.
- `api`: the callable signature or flag/subcommand as written in code. For CLI
  flags: `` `bun install --frozen-lockfile` `` style is fine, no surrounding
  backticks needed.
- `status`: `stable` | `experimental` | `deprecated`.
- `evidence`: at least one item. Types: `docs` (url), `blog` (url),
  `types` (note: file/symbol), `runtime` (note: what you ran + observed).
- `references`: 1–4 per skill, split by topic so each reference file is a
  focused table. Entries only inside references.
- `related`: 2–5 links, mixing `requires` (skill is needed to use this one
  properly) and `see-also`. Point to real skill ids from the 26 listed below.
- `description`: must contain an explicit `Use when ...` clause with concrete
  trigger words (API names, package names, task verbs).

## Verifier output — `.research/verified/<skill>.json`

Verifiers read `.research/raw/<skill>.json` (claims only) and independently
re-check against sources and the local runtime. Output:

```json
{
  "skill": "bun-code",
  "checkedAt": "2026-12-20",
  "summary": { "total": 32, "confirmed": 30, "fixed": 1, "rejected": 1 },
  "entries": [
    {
      "id": "bun-code:Bun.sleep",
      "verdict": "confirmed | fixed | rejected",
      "notes": "Why / what changed.",
      "corrected": null
    }
  ],
  "metaIssues": ["Problems with description/guidance/related/references grouping, if any."]
}
```

- `confirmed`: claim checks out as written (existence, signature, replaces,
  better/worse claims, since, live docsUrl pointing at the right section).
- `fixed`: mostly right but a field needed correction — put the corrected entry
  object (full `CatalogEntry`) in `corrected` (and state what changed in `notes`).
- `rejected`: wrong, unverifiable, duplicated in another skill, or not public —
  put the reason in `notes`; `corrected` is `null`.
- `metaIssues`: concrete fixes for `description`, `guidance`, `related`,
  reference grouping (e.g. "move X to bun-http"), or empty array.
- Verifiers must not "fix" an entry just by reading the researcher's evidence —
  re-check docs and runtime themselves (`bun -e`, `bun --help`, WebFetch).

## The 26 skills and ownership

Each skill owns its domain; pointers to another domain go in `related`.

1. `bun-code` — runtime essentials & utilities: `Bun.version`, `Bun.revision`,
   `Bun.env` (pointer to `bun-config` for .env files), `Bun.argv`, `Bun.main`,
   `Bun.sleep`/`Bun.sleepSync`, `Bun.hash`, `Bun.inspect`/`Bun.inspect.table`,
   `Bun.color`/`Bun.enableANSIColors`, `Bun.stringWidth`, `Bun.deepEquals`,
   `Bun.escapeHTML`, `Bun.which` (pointer/alias with `bun-shell`), `Bun.nanoid`,
   `Bun.randomUUIDv7`, `Bun.peek`, `Bun.openInEditor`, `Bun.gc`,
   `Bun.generateHeapSnapshot`, `Bun.unsupported`, YAML/TOML/JSONC/JSON5 parsers
   (`Bun.YAML`, `Bun.TOML`, `Bun.JSONC`, `Bun.JSON5`), `Bun.semver`,
   `import.meta.dir/file/path/url/main/require`, `Bun.concatBytes`,
   `Bun.readableStreamTo*`/`writableStreamToBytes` helpers (pointer to
   `bun-file-io` for file streams), `Bun.build` pointer, `Bun.serve` pointer,
   stdin/stdout globals (`Bun.stdin` → pointer to `bun-file-io`), `process`/`Buffer`
   standard globals where Bun extends them, error/stack inspiration helpers if
   any, `Bun.peek`, `Bun.deepEquals`, `Bun.diff` (1.5, also mention in
   `bun-code`), `Bun.Find`? (only if it exists — verify), `Bun.password` is owned
   by `bun-crypto`.
2. `bun-file-io` — `Bun.file`, `Bun.write`, `Bun.fileURLToPath`,
   `Bun.pathToFileURL`, `Bun.open`? (verify), `Bun.stdin`/`Bun.stdout`/`Bun.stderr`,
   `Bun.Glob`, `Bun.Archive` (tar + zip, 1.5), `Bun.Image` (metadata/resize/format),
   `Bun.mmap`, stream helpers around files, `Blob`/`File` extensions, file import
   attributes (`with { type: "file" }`), `import.meta` file helpers belong to
   `bun-code`, `node:fs` replacement notes, incremental writers
   (`file.writer()`, `Bun.file(fd)`), `FileSink`, `Bun.file().slice()/stream()/text()/json()/arrayBuffer()/bytes()/exists()/size/type/name/lastModified`,
   `Bun.write(path, Response)` streaming (1.4.1), directory listing (`Bun.Glob`,
   `node:fs.readdir` notes), `Bun.file` with URLs, `Bun.CryptoHasher` is
   `bun-crypto`.
3. `bun-shell` — `Bun.$` (`$` tagged shell), shell built-ins & features
   (pipes, redirects, `$.nothrow`, `$.throws`, `$.env`, `$.cwd`, `$.preferLocal`,
   `$.quiet`, `$.escape`, `ShellOutput` methods `.text/.json/.arrayBuffer/.blob/.lines/.not`?),
   `Bun.spawn`/`Bun.spawnSync` (options: cmd, env, cwd, stdio, stdin, stdout,
   stderr, onExit, ipc, timeout, killSignal, maxBuffer, windowsHide,
   windowsVerbatimArguments, argv0, autoKill? — verify), `Subprocess` API
   (`.pid`, `.stdin/.stdout/.stderr`, `.exited`, `.kill()`, `.send()`,
   `.ref()/.unref()`, `resourceUsage()`, `.exitCode`, `.signalCode`),
   inter-process communication, `Bun.Terminal` (if it exists in 1.5 — verify),
   shell script files (`bun run ./script.ts` with `$`), `node:child_process`
   replacements, `Bun.which` (owns it here; `bun-code` may point to it).
4. `bun-net` — `fetch` global & Bun-specific extensions (proxy, tls, verbose,
   `unix` socket, keepAlive, `decompress`, `signal`, `redirect`, `headers` as
   object, `format`, `body` as Bun.file/Blob/FormData), `Bun.FetchSession` (1.4.3),
   `fetch` Unix socket, `websocket` client (`new WebSocket` — Bun extension
   options: perMessageDeflate, headers, protocol, proxy, tls, binaryType),
   `Bun.connect`/`Bun.listen` (TCP/UDP/TLS sockets, `data`/`open`/`close`/`drain`/
   `error`/`handshake`, `write`/`flush`/`end`/`ref`/`unref`), `Bun.dns`
   (if any) + `node:dns` notes, `Bun.gzipSync`/`gunzipSync`/`deflateSync`/
   `inflateSync`/`Bun.zstdCompress*`/`zstdDecompress*`/`Bun.brotliCompress*`?
   (verify exact names — compression helpers), `CompressionStream`/`DecompressionStream`,
   `node:net`/`node:tls`/`node:http` client replacements, `fetch` proxy env,
   Happy Eyeballs (1.4.x/1.5 pointer), `Bun.resolveSync`/`Bun.resolve`? (module
   resolution — put here if network-ish? No: put module resolution in `bun-code`
   as runtime utility if it exists).
5. `bun-crypto` — `Bun.password` (hash/verify, argon2id/argon2i/argon2d/bcrypt,
   options), `Bun.CryptoHasher` (sha256/sha512/sha1/md5/blake2b?/shake? — verify),
   `Bun.hash` (wyhash, crc32, adler32, xxhash32/64, murmur32/64/128, cityHash32/64,
   md5/sha1/sha256/sha512 helpers if any), `Bun.secrets` (OS keychain/libsecret,
   API), `Bun.SHA256`? (verify), `Web Crypto` / `SubtleCrypto` support notes,
   `node:crypto` replacements, `crypto.getRandomValues`, `Bun.randomUUIDv7`
   pointer to `bun-code`, `Bun.CSRF` if it exists (verify; otherwise `bun-http`).
6. `bun-workers` — `Worker` (Bun's global Worker: options `type`, `preload`,
   `smol`, `name`, `argv`? — verify), `worker_threads` compat notes,
   `postMessage`/`onmessage`/structured clone, `SharedArrayBuffer`/`Atomics`,
   `Bun.isMainThread`, `Bun.ModuleGraph` (experimental, 1.4.3), parallel
   `Bun.build`/plugin workers? (pointers), `Worker` with TS directly, Web
   Workers API differences vs browser, `Bun.spawn` pointer (processes ≠ threads).
7. `bun-ffi` — `bun:ffi` (`dlopen`, `linkSymbols`, `FFIType`, `CString`, `ptr`,
   `read`, `toArrayBuffer`, `JSCallback`, `viewSource`, `cc` helper?, `suffix`
   for cross-compile), `bun:jsc` (`serialize`, `deserialize`, `heapStats`,
   `memoryUsage`, `getRandomSeed`, `describe`? — verify), N-API / `napi` loader
   status, native addon support (`.node` files), `bun build` `napi` loader
   pointer, `process.dlopen`, `bun:embed`? (only if public).
8. `bun-web-apis` — built-in web-standard APIs supported by Bun and their
   Bun-specific extensions/divergences: `fetch`/`Request`/`Response`/`Headers`
   (pointer to `bun-net`), `WebSocket` (pointer), `URL`/`URLSearchParams`,
   `TextEncoder`/`TextDecoder`, `AbortController`/`AbortSignal`, `EventTarget`/
   `Event`, `Blob`/`File`/`FormData`, `ReadableStream`/`WritableStream`/
   `TransformStream`/`pipeThrough`/`TextDecoderStream`, `structuredClone`,
   `Crypto`/`SubtleCrypto`, `atob`/`btoa`, `performance`, `navigator`,
   `localStorage`/`sessionStorage`? (verify), `WebSocketStream`? (verify),
   `CompressionStream`, `URLPattern`, `CustomEvent`, `DOMException`,
   `ImageData`?/`OffscreenCanvas`? (verify), `Bun` globals list & deviations
   (e.g. `Buffer`, `process`, `console`, `setTimeout` returning number vs
   Timeout — verify). Keep entries focused on "exists + deviation" not duplicating
   `bun-net`.
9. `bun-http` — `Bun.serve`: fetch handler, `routes` API (static/dynamic/handler/
   HTML/method/params/wildcard/`Response`, `BunRequest`, `req.params`, `req.cookies`?),
   `error` handler, `development`/`production` (1.5 default production!),
   options (`port`, `hostname`, `unix`, `reusePort`, `maxRequestBodySize`,
   `idleTimeout`, `tls`, `http2` (1.4.1), `dispose`? — verify), `server` object
   (`fetch`, `reload`, `stop`, `upgrade`, `publish`, `subscribe`, `requestIP`,
   `pendingRequests`, `pendingWebSockets`, `address`, `port`, `url`,
   `timeout(req, secs)`, `hostname`), WebSockets (`websocket` handler:
   `open/message/close/ping/pong/drain`, `ws.send`, `publish`, `subscribe`,
   `unsubscribe`, `isSubscribed`, `cork`, `close`, `terminate`, `getBufferedAmount`,
   `binaryType`, `pause`/`resume` (1.4.1), `perMessageDeflate`, `backpressureLimit`,
   `closeOnBackpressureLimit`, `idleTimeout`, `maxPayloadLength`, `compression`),
   static routes, HTML imports pointer to `bun-ssr`, streaming responses & SSE,
   `Response` helpers, cookies, `HTMLRewriter` (Bun's HTMLRewriter API:
   `on`, `onDocument`, `transform`, handlers `element/text/comments/doctype`),
   `Bun.CSRF` if exists, `server.requestIP`, HTTP/2 limitations, Node `http`
   server compat pointer (`node:http`), `Bun.serve` idle CPU/memory notes (1.4.3/1.5),
   `Bun.serve` error handling, `server.reload` hot reload.
10. `bun-backend` — backend orchestration & ops patterns built on Bun:
    graceful shutdown (`server.stop(closeActiveConnections?)`, SIGTERM/SIGINT),
    `reusePort` & multi-process scaling/cluster (Node `cluster` compat? verify),
    `Bun.cron` scheduler (and crontab syntax), `--hot`/`--watch` dev reload,
    production defaults in 1.5 (`NODE_ENV=production`-like behavior for
    `Bun.serve`/`bun build` — verify exact semantics), `Bun.serve` performance
    facts (idle CPU 71–91% less, lower idle memory — with source), `Bun.sleep`
    pointer, logging (`console` format, `Bun.inspect` pointer), health/readiness
    patterns (brief), env handling pointer (`bun-config`), `Bun.spawn` for
    workers/child processes pointer, deploy targets (`bun build --compile`
    pointer to `bun-compile`, `bun build --target=bun`), `Bun.serve` `maxRequestsPerConnection`?
    (verify), `server.timeout`. Keep this skill mostly composition + the
    backend-only APIs (`Bun.cron`, cluster/reusePort, shutdown).
11. `bun-sqlite` — `bun:sqlite`: `Database` constructor options (`readonly`,
    `readwrite`, `create`, `strict`, `safeIntegers`, `timeout`?), `.query()`
    (`.get/.all/.run/.values/.iterate/.as/.named/.simple/.finalize`), `.prepare`,
    `.run`/`.get`/`.all`/`.exec`, `.transaction` (nested, rollback), `.loadExtension`,
    `.function` (UDFs, 1.4.4, options `deterministic`/`directOnly`/`varargs`),
    `.aggregate`, `.backup`, `.serialize`/`.deserialize`, `.close`, `.filename`,
    `.inTransaction`, `.run().changes`/`lastInsertRowid`, `changes`/`totalChanges`,
    `SQL` template tag (`db.query(sql`...`)`? verify), strict/named params,
    WAL/pragma via `exec`, `lastInsertRowid`, `.setQueryTimeout`?, `.iterate`
    limits, `.as(Class)` mapping, `node:sqlite`/`better-sqlite3` replacements,
    Bun's `sql` helper. Verify exact API against docs and `bun -e`.
12. `bun-sql` — `Bun.SQL` (multi-database client): `new Bun.SQL(url, options)`,
    adapters (`Bun.SQL.Postgres`, `Bun.SQL.MySQL`, `Bun.SQL.MariaDB`,
    `Bun.SQL.SQLite`?), URL schemes (`postgres://`, `mysql://`, `sqlite://`),
    tagged-template queries, `.unsafe`, `.simple`, `.begin`/transactions,
    `.savepoint`, `.array()`, `.values()`, `.raw()`, `.execute()`, `.forEach()`,
    `.cursor()`, `.close()`, `.file()`, `.options`, `.reserve()`? (verify),
    pooling (`max`, `idleTimeout`, `connectionTimeout`, `maxLifetime`?),
    `prepare`, `bigint`, `transform` (camel/snake), `onclose`/`onconnect`,
    `connection` options, query cancellation (1.4.4), COPY as web streams (1.4.4),
    PG arrays from JS arrays (1.4.4), connection reuse under `bun --hot` (1.4.4/1.5),
    `sql` fragment helper, TLS/SSL options, notifications? (verify), `pg`/
    `mysql2`/`postgres.js` replacements.
13. `bun-redis` — `Bun.redis` / `RedisClient`: constructor options (`url`,
    `connectionTimeout`, `autoReconnect`, `enableOfflineQueue`, `tls`,
    `checkServerIdentity`, `username`/`password` in URL, `enableAutoPipelining`?),
    methods (`get/set/setex/getdel/hget/hmset/hgetall/hdel/hkeys/hvals/hlen/hexists/
    hincrby/hscan`, `incr/decr/incrby/decrby`, `expire/ttl/persist`, `del/exists/type/keys/scan`,
    `lpush/rpush/lpop/rpop/lrange/llen`, `sadd/srem/smembers/sismember/scard`,
    `zadd/zrange/zrem/zcard/zscore`, `publish/subscribe/unsubscribe/psubscribe`,
    `multi/exec`, `pipeline`?, `send`/`raw`, `echo/ping/select/quit/close`,
    `connected`, `buffers`? `{ buffer: true }` (1.5), `increx()` (1.5),
    `client.getBuffer`? — verify exact names via docs/types/runtime), pub/sub
    API (`subscribe` callback args, `unsubscribe`), errors/reconnect (1.5),
    TLS `checkServerIdentity` (1.5), `ioredis`/`redis` replacements.
14. `bun-s3` — `Bun.s3` / `S3Client`: `Bun.s3.file(path, options)`,
    `Bun.s3.write(path, data, options)`, `Bun.s3.delete`, `Bun.s3.exists`,
    `Bun.s3.size`, `Bun.s3.stat`, `Bun.s3.unlink`, `Bun.s3.presign`,
    `Bun.s3.credentials`? (verify), client options (`accessKeyId`, `secretAccessKey`,
    `sessionToken`, `bucket`, `endpoint`, `region`, `acl`, `storageClass`,
    `requestChecksumCalculation`?, `partSize`?, `virtualHostedStyle`?),
    `S3File` methods (`.text()/.json()/.arrayBuffer()/.bytes()/.exists()/.size/.type/.stat()/.unlink()/.delete()/.stream()/.slice()/.writer()/.presign()/.transform()`?),
    `S3Client` methods (`.file/.write/.delete/.exists/.size/.stat/.unlink/.presign/.credentials`?),
    multipart upload low-memory (1.4.x/1.5), R2/S3-compatible endpoints,
    env vars (`S3_ACCESS_KEY_ID`, ...), `@aws-sdk/client-s3` /
    `@aws-sdk/lib-storage` replacements, `Bun.write(s3file, ...)` interop,
    `Bun.file`/`Bun.write` with S3 file.
15. `bun-frontend` — browser-targeted dev/build workflow: dev server
    (`bun ./index.html`, `bun --hot ./index.html`), HTML imports basics (full
    SSR lifecycle owned by `bun-ssr`; here: browser bundling of HTML entry),
    React Fast Refresh, `import.meta.hot` API (`accept`, `dispose`, `data`,
    `decline`, `invalidate`, `prune`, `on`?), `import.meta.glob` (1.5; Vite
    compat, `eager`, `import`, query suffixes), `?worker`, `?inline`, `?init`,
    `?url`? (verify), `?raw`? (verify), asset imports (images/css/json/text),
    CSS processing (`*.module.css`? CSS modules, `bun build` CSS minify,
    Tailwind/Sass via plugins guides), plugins for frameworks (React/Tailwind
    loader usage), `bunfig` `[serve.static]` config (plugins, env, define?),
    `publicPath`, `development` error overlay, `BUN_PUBLIC_*` env? (verify),
    `bun build ./index.html --outdir=dist --minify --splitting --sourcemap`,
    `Bun.build({ target: "browser" })` pointer to `bun-build`, `node_modules`
    auto-resolution, JSX automatic runtime, `--target=browser`.
16. `bun-ssr` — fullstack SSR with Bun: HTML imports in `Bun.serve` (`import
    page from "./page.html"`, `routes: { "/": page }` or `Response`), React SSR
    (`react-dom/server` `renderToReadableStream`, `hydrateRoot` client entry,
    `react` `act`?), streaming SSR, `development` mode dev server with HMR +
    error overlay + `bun --hot`, production build (`bun build ./src/index.html
    --outdir ./dist` + `Bun.serve` static or HTML imports), `bunfig` serve
    config pointer (`[serve.static]` plugins/env), error overlay (1.4.4
    redesigned), `allowedHosts` dev-server option (1.4.x/1.5), `Bun.serve`
    routes HTML pointers to `bun-http`, SSR with other frameworks (show
    pattern, no deep per-framework config), `createElement`? no.
17. `bun-build` — `bun build` CLI & `Bun.build` API: targets (`browser`,
    `bun`, `node`, `bun-*`?), formats (`esm`, `cjs`, `iife`), `splitting`,
    `minify` (whitespace/syntax/identifiers), `sourcemap` (`none/inline/linked/external`),
    `outdir`, `outfile`, `root`, `publicPath`, `naming`, `external`, `packages`,
    `define`, `banner`/`footer`, `drop`, `conditions`, `env` (`--env=inline|disable`,
    `BUN_PUBLIC_*`), `tsconfig`/`jsx` options (`jsxFactory`, `jsxFragment`,
    `jsxImportSource`, `jsxSideEffects`), `bytecode` (`--bytecode`), `dts`
    (`--dts`, 1.4.x), `library` (`--library`, package.json `exports`-aware),
    `--compile` pointer to `bun-compile`, `--target=node` notes, loaders table
    (`js/ts/jsx/tsx/css/html/json/json5/toml/yaml/text/file/napi/binary/base64/
    dataurl/copy/empty/local-css/global-css/shared` — verify exact set; new in
    1.4.x–1.5: `binary/base64/dataurl/copy/empty/local-css/global-css`),
    plugin API (`Bun.plugin` CLI config, `onResolve`, `onLoad`, `onStart`?,
    `onEnd`? `onBeforeParse`?), `Bun.build` result (`outputs`, `logs`, `success`,
    `artifacts`?), `Bun.build` options (`entrypoints`, `target`, `format`,
    `splitting`, `minify`, `sourcemap`, `external`, `define`, `loader`, `plugins`,
    `naming`, `root`, `publicPath`, `outdir`, `throw`?, `env`, `drop`, `banner`,
    `footer`, `metafile`, `conditions`, `packages`, `tsconfig`, `jsx`, `compile`,
    `bytecode`, `dts`, `library`?), esbuild plugin compatibility (`build.onResolve`),
    `Bun.Transpiler` (`transformSync`, `scan`, `scanImports`, `transform`),
    macros (`with { type: "macro" }`, `Bun.macro`? — verify), `import source` wasm
    (1.5), `import.meta.glob` (pointer to `bun-frontend` for browser; here:
    bundler support), `--watch`/`--no-bundle`? (`bun build --watch`, `--compile`),
    `--production`/`--no-production`? (`--minify` defaults in 1.5), code splitting
    details, sourcemaps accuracy, `--ssr`? (verify), `--asset-naming`?
18. `bun-compile` — `bun compile` (1.5) / `bun build --compile`: usage
    `bun compile ./app.ts --outfile=app`? (verify exact CLI), single-file
    executable, cross-compilation targets (`bun-linux-x64`,
    `bun-linux-x64-baseline`? `bun-linux-arm64`, `bun-darwin-x64`,
    `bun-darwin-arm64`, `bun-windows-x64`, `bun-windows-arm64`? — verify list
    from docs), `--trim` (1.5), `--no-compile-runtime` (1.5), `--explain` (1.5),
    `--bytecode` (`--compile --bytecode`), `--minify`, `--sourcemap`,
    `--embed`? `--asset`?, `--compile-autoload-dotenv/tsconfig/package-json`
    (flags exact names — verify), `--compile-exec-argv`, windows metadata flags
    (`--windows-icon`, `--windows-hide-console`, `--windows-title`,
    `--windows-publisher`, `--windows-version`, `--windows-description`,
    `--windows-copyright`), `Bun.embeddedFiles` (in compiled binary),
    `process.execPath`, `import.meta.url` in compiled binaries, `NODE_ENV`
    defaults, `Bun.build({ compile })` API if present, compile-time file
    embedding via imports (`with { type: "file" }`), Express 3.5x faster /
    39% less memory claims (1.5 blog — cite), size examples (hello world
    19.4 MB with --trim), executable permissions, `bun compile` vs
    `bun build --compile` differences.
19. `bun-tools` — `bun check` (built-in TS type checker; flags `--no-follow-imports`,
    `-i`? incremental, `--check` on `bun run/test/build`, TS 7.1 support, 1.4.3/new 1.5),
    `bun lint` (1.5: rules count 1,048, `eslint.config.*`/`.oxlintrc.json`
    compat, `--type-aware`, `--fix`, `--staged`, `--changed`, `[lint]` config
    pointer), `bun fmt` (1.4.4/1.5: Prettier-compatible, file types list,
    `--check`? `--write`?, config files, `bun fmt --staged`?), `bun repl`,
    `bun create` (`bun create <template>`), `bun init`, `bun upgrade`
    (`--canary`/`--stable`?), `bun --help`, `bun --revision`, `bun build --help`,
    bash/zsh completion? (verify), `bun pm` is package-manager. Check exact
    flags via local `bun <cmd> --help`.
20. `bun-config` — `bunfig.toml`: `[install]` (`registry`, `exact`, `frozenLockfile`,
    `dryRun`, `production`, `optional`, `dev`, `peer`, `save`, `save-text-lockfile`,
    `linker`, `globalStore`, `cache`, `offline`, `prefer`, `auto`, `security`
    (`minimumReleaseAge`?), `trustedDependencies` pointer), `[install.scopes]`,
    `[install.cache]` (`disable`, `disableManifest`, `dir`), `[run]`
    (`shell`, `bun`, `silent`, `no-install`?), `[test]` (`root`, `preload`,
    `coverage`, `coverageThreshold`, `coverageSkipTestFiles`, `coverageReporter`,
    `coverageDir`, `environment`? — verify), `[serve.static]` (`plugins`,
    `env`), `[loader]`? file-extension loaders, `[lint]` (1.5), `[fmt]`? (verify),
    `jsx` options (`jsxFactory`, `jsxFragment`, `jsxImportSource`, `jsxSideEffects`),
    `telemetry`, `smol`? (verify), `debug`?, `conditions`?, `preload`? (top-level
    vs `[run]` — verify), `.env` loading & precedence (`.env`, `.env.local`,
    `.env.production`, `.env.development`, `.env.test`, NODE_ENV behavior,
    `--env-file`), `Bun.env`/`process.env`, env expansion `$VAR` in `.env`,
    `BUN_INSTALL`, `BUN_INSTALL_CACHE_DIR`, `BUN_CONFIG_VERBOSE_FETCH`?,
    `NO_COLOR`/`FORCE_COLOR`, `DO_NOT_TRACK`?, `BUN_DEBUG_QUIET_LOGS`? (verify),
    `--config=<path>` flag, `bunfig.toml` discovery, `[$HOME/.bunfig.toml]`
    global config.
21. `bun-package-manager` — `bun install` (flags: `--frozen-lockfile`,
    `--production`, `--omit`, `--dev`, `--optional`, `--peer`, `--dry-run`,
    `--force`, `--no-save`, `--save`, `--exact`, `--lockfile-only`, `--yarn`,
    `--offline`, `--backend`?, `--linker`, `--global`?, `--concurrent-scripts`?,
    `--filter`, `--cwd`), `bun add` (`-d`, `--dev`, `--optional`, `--peer`,
    `--exact`, `--global`, `--cwd`, `--filter`, `--no-save`, `--trust`?),
    `bun remove`, `bun update` (`--latest`, `--interactive`?, `--recursive`?),
    `bun link`/`unlink`, `bun patch`/`bun patch --commit`/`bun patch <pkg>`,
    `bun pm` subcommands (`bin`, `ls`, `cache`, `cache rm`, `migrate`,
    `pack`, `whoami`, `untrusted`, `trust`, `fetch`, `pkg`?, `version`?),
    `bun audit`, `bun outdated`, `bun publish` (`--recursive`, `--dry-run`,
    `--access`, `--tag`?), `bun why`, `bun info`, `bunx` (`bunx <pkg>`,
    `--bun`, `--package`, `--no-install`?), lockfile `bun.lock` (text JSONC,
    migration from `bun.lockb`, `--save-text-lockfile`), workspaces
    (`"workspaces"` globs, `--filter`, catalog protocol `catalog:`),
    `trustedDependencies` / lifecycle scripts / `bun pm trust --all`,
    `minimumReleaseAge` security, `packageExtensions` (pnpm-like peers),
    `overrides`/`resolutions`?, peer dependency handling, `bun install --linker=hoisted`,
    Yarn Berry lockfile migration, `.npmrc` support, `bun install` warm-cache
    speed (3.8x 1.5 claim), `node_modules/.cache`? (`bun install --force`),
    registry auth (`$HOME/.npmrc`, `bunfig [install.scopes]`), `bun install --registry`,
    `BUN_INSTALL_CACHE_DIR` pointer to `bun-config`, single-file executables
    from npm packages? (no).
22. `bun-run` — `bun run` / `bun <file>`: executing TS/JS directly, scripts
    from `package.json` (`bun run dev`, `bun run` list, `bun run --filter`),
    `bun <file>` shortcut, `bun -e`/`-p`/`--print`, stdin (`bun -`?), `--watch`,
    `--hot` (hot reload semantics, `import.meta.hot` pointer to `bun-frontend`),
    `--bun` (force Bun for `node` shebangs / CLIs), `--smol`, `--inspect`/
    `--inspect-brk`/`--inspect-wait`, `--preload`, `--conditions`, `--cwd`,
    `--env-file`, `--no-install` (auto-install disabled), `--silent`, `--shell`
    (`bun`/`system`), `--elide-lines`, `--check` (typecheck before running? 1.5),
    `--filter`, `--parallel`? (verify), `--concurrent-scripts`? (verify),
    shebang `#!/usr/bin/env bun`, `bun run ./script.ts` executable scripts,
    `Bun.argv` pointer, `package.json` `"scripts"` lifecycle hooks? (pre/post
    scripts — verify Bun runs `pre*`/`post*`), node flags passthrough
    (`bun --bun run`, `--preserve-symlinks`, `--max-old-space-size`?), top-level
    await exit code 13 behavior (1.5 breaking), `NODE_OPTIONS` support?,
    auto-install on missing packages (`bun run` without `bun install`, 1.4.x?),
    `bun run --watch` vs `--hot` differences, exit codes.
23. `bun-test` — `bun test` core: CLI flags (`-t/--test-name-pattern`,
    `--todo`, `--only`, `--skip`, `--timeout`, `--bail`, `--retry`?, `--rerun-each`?,
    `--coverage` + `--coverage-reporter=text|lcov`, `--coverage-dir`,
    `--coverage-threshold`, `--coverage-skip-test-files`?,
    `--watch`, `--preload`, `--isolate=modules|none`, `--environment`?,
    `--randomize`?, `--seed`?, `--update-snapshots`/`-u`, `--pass-with-no-tests`,
    `--changed`?, file filters, root detection `bunfig [test].root` pointer),
    `test`/`it`/`describe`/`test.each`/`describe.each`, hooks
    (`beforeAll/afterAll/beforeEach/afterEach`), `expect` matchers (full list:
    `toBe`, `toEqual`, `toStrictEqual`, `toMatchObject`, `toContain`,
    `toContainEqual`, `toThrow`, `toThrowError`, `toMatch`, `toMatchSnapshot`,
    `toMatchInlineSnapshot`, `toHaveLength`, `toHaveProperty`, `toBeDefined`,
    `toBeUndefined`, `toBeNull`, `toBeTruthy`, `toBeFalsy`, `toBeGreaterThan`,
    `toBeGreaterThanOrEqual`, `toBeLessThan`, `toBeLessThanOrEqual`,
    `toBeCloseTo`, `toBeNaN`, `toBeInstanceOf`, `toHaveBeenCalled`,
    `toHaveBeenCalledTimes`, `toHaveBeenCalledWith`, `toHaveBeenLastCalledWith`,
    `toHaveBeenNthCalledWith`, `toHaveReturnedWith`, `toHaveBeenCalledBefore`,
    `toHaveBeenCalledAfter`, `toHaveBeenCalledOnceWith`?, `toBeEmpty`?,
    `toSatisfy`?, `resolves`/`rejects`, `not`, asymmetric matchers
    (`expect.any`, `expect.anything`, `expect.arrayContaining`,
    `expect.objectContaining`, `expect.stringContaining`,
    `expect.stringMatching`, `expect.closeTo`?, `expect.not`),
    `expect.poll` (1.5), `expect.soft` (1.5), `expect.extend`,
    `mock`/`jest`/`vi` fns (`mock()`, `mock.module`, `spyOn`/`jest.spyOn`,
    `mock.restore`, `mock.clearAllMocks`, `mock.reset`, `mockImplementation`,
    `mockReturnValue`, `mockResolvedValue`, `mockRejectedValue`, `toHaveBeenCalled*`),
    module mocks hoisted (1.5), `vi.mock`/`vi.fn`/`vi.spyOn`/`vi.hoisted`? from
    `"vitest"` compat (1.5; no `vitest.config.ts`), Vitest `test.extend`
    fixtures (1.5), fake timers (`jest.useFakeTimers`, `advanceTimersByTime`,
    `runAllTimers`, `setSystemTime`, `useRealTimers`), snapshots (`__snapshots__`,
    `.snap`, `toMatchSnapshot`, `update`), `node:test` compat? (verify),
    `test.todo`/`skip`/`only`, `test.if`? (verify), `beforeEach` timeout,
    `--coverage` engine (used to be Istanbul? 1.5?), preload scripts, DOM
    environments (`--environment=jsdom|happy-dom` / pragma — pointer to
    `bun-frontend-test`), concurrency (files parallel, tests sequential),
    `test()` return/thenable, `Set`/`Map` equality, `bun:test` module imports.
24. `bun-frontend-test` — testing frontend code with `bun test`: jsdom &
    happy-dom environments (1.5: `// @vitest-environment jsdom`,
    `/** @jest-environment jsdom */`, `--environment=jsdom`, per-file pragma,
    config), `@testing-library/react`/`react` testing patterns (preload with
    `GlobalRegistrator`? — jsdom/happy-dom setup via preload, `document`/`window`
    globals, `IS_REACT_ACT_ENVIRONMENT`), happy-dom 20.x? speed, jsdom 30/31
    support (1.5), CSS/asset/image imports in component tests (via bundler),
    `import.meta.glob` in tests, mocking `import.meta.hot`? / `fetch` mocks,
    snapshot tests for components, user-event + fake timers, `--isolate=modules`
    for DOM isolation, `bunfig [test].preload` setup file, React Fast Refresh
    not applied in tests note, component SSR testing pointer `bun-ssr`,
    `expect` DOM matchers? (does bun:test have jest-dom integration? verify —
    likely use `@testing-library/jest-dom` + preload), Next/Vite migration notes
    (`vitest.config.ts` not read).
25. `bun-backend-test` — testing backend code with `bun test`: `Bun.serve` in
    tests (`port: 0`, `server.port`, `server.url`, `server.fetch(req)` direct
    without network, `server.stop(true)` in `afterAll`, `development: false`?),
    integration fetch tests (`fetch(server.url + "/path")`), websocket tests
    (`server.upgrade`, `WebSocket` client in test), `Bun.serve` routes testing
    (`routes` handlers), SQLite testing (`new Database(":memory:")`, per-test
    `beforeEach` create/`afterEach` close, temp file DB via `tmpdir`),
    `Bun.SQL` testing/mocking (`mock.module("bun", ...)`? — verify whether
    mockable; sqlite adapter for tests), Redis/S3 mocking strategy
    (`mock.module`, fake servers), `Bun.file` fixtures & temp files, env
    isolation (`beforeEach` reset env, `bunfig preload`), running
    `--isolate=modules` for module state, parallel test file servers,
    `reusePort` not needed in tests, `mock.module` hoisting (1.5) and
    `mock.restore`, snapshotting JSON APIs, streaming/SSE response tests,
    `server.requestIP`, `--timeout` for slow integration tests, `preload` setup
    script example, testing `Bun.cron`?, worker/queue tests pointer.
26. `bun-node-compatibility` — Node.js compatibility reference & how to check:
    tools/approaches Bun provides to assess/ensure compatibility (`bun --bun`
    forcing Bun for `node` shebangs/CLIs, `bun install` resolving native
    addons and npm packages, `bun test` running `node:test`/Jest/Vitest
    suites, `bun build --target=node`/`--target=bun` for portability checks,
    `bun pm trust` for lifecycle scripts, `bun --revision`?, `Bun.unsupported`?,
    `node` compat docs page, `bun --smol`? no; `process.versions.bun`/
    `typeof Bun !== "undefined"` detection, `Bun.isMainThread`?, conditional
    exports `"bun"` condition, `node:` module resolution), node: module → Bun
    replacement/status table (fs, fs/promises, child_process, crypto, http,
    https, net, tls, dns, zlib, sqlite, test, worker_threads, stream,
    stream/web, buffer, path, os, process, url, util, events, timers,
    timers/promises, querystring, assert, module, vm, perf_hooks, readline,
    inspector, diagnostics_channel, cluster, dgram, string_decoder, tty, v8,
    async_hooks, http2, https, wmi? no), N-API/native addons (`node-gyp`
    packages, `.node` loading, `bun build` napi loader), known incompatible
    packages/APIs (list concrete), 1.5 Node compat additions (http/sockets/TLS,
    `node:diagnostics_channel`, `ws`, `node:crypto`, 3.4x faster large
    `node:http` responses, jsdom 30/31, socket.io, better-sqlite3 13, mysql SSL,
    `util.diff()`, `node:sqlite`, `node:zlib` zip API, `node:dns` TLSA/NAPTR,
    `node:tls` PSK, more libuv native-addon functions), monorepo/package.json
    `engines`/`exports` conditions (`bun` condition), `--bun` flag on
    `bunx`/`bun run`, `bun run --bun`, `bunx --bun`, `bun install --backend`?,
    `Bun` globals vs Node (`Bun.serve` vs `node:http`), runtime differences
    (e.g. `process.binding` support level, `vm` module limitations,
    `worker_threads`), breaking changes in 1.5 list (prod defaults, await
    assertions, hoisted mocks, vitest semantics, CSS targets, TLA exit 13),
    plus a "diagnostic commands" reference with a few ready-to-run commands
    (grep `from "node:` imports, `node -e` vs `bun -e` probes, checking
    `bun --bun <cli>`, `bun install --frozen-lockfile`, `bun test`).
    This skill's entries use `kind` implicitly — represent tools/approaches as
    normal `CatalogEntry` items with `api` = command/API, `what` = approach,
    `replaces` = the Node equivalent, and sections grouped by references
    (e.g. "How to check compatibility", "node: module replacements",
    "Known incompatibilities", "Breaking changes in 1.5").

If an item in your assignment turns out not to exist in 1.5.0, do not include
it as an entry; mention it in a top-level `"notes"` field (array of strings) of
the skill JSON so we know it was checked.
