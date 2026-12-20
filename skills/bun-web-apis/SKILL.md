---
name: bun-web-apis
description: "Web platform APIs built into Bun and their Bun-specific extensions or deviations. Use when using URL/URLSearchParams/URLPattern, AbortController/AbortSignal, EventTarget/CustomEvent, Blob/File/FormData, TextEncoder/TextDecoder, atob/btoa, Uint8Array base64/hex, ReadableStream/WritableStream/TransformStream/direct streams, async-generator Response bodies, structuredClone, MessageChannel/BroadcastChannel, setTimeout return values (Timeout vs number), navigator, performance, console output, ShadowRealm, or checking which browser globals (localStorage, WebSocketStream, ImageData, OffscreenCanvas) Bun lacks."
---

# Web-standard APIs in Bun: globals, streams, encoding & deviations

Web-standard globals Bun ships natively (URL, Abort, events, Blob/FormData, streams, text encoding, structuredClone, messaging) with Bun extensions, 1.5 Rust speedups and documented deviations from browsers and Node.

## Rules

- Server-side web globals, not a DOM: `self === globalThis` and `global` exist; `window`, `document`, `localStorage` and other browser-only APIs are absent.
- Network/worker/crypto details live in `bun-net` (fetch, WebSocket, CompressionStream), `bun-crypto` (SubtleCrypto, Bun.password) and `bun-workers` (Worker, MessageChannel/BroadcastChannel, shared memory).
- Streams: prefer `for await` and `.text()`/`.bytes()`/`.json()`/`.blob()`; use `type: "direct"` streams or async-generator `Response` bodies for high throughput.
- `TextEncoder` is UTF-8 only (labels ignored); `TextDecoder` accepts WHATWG encodings (`utf-16le`, `gbk`, `shift_jis`, `windows-1252`, …) and rejects unknown labels.
- Timers return Node-style `Timeout`/`Immediate` objects with `ref()`/`unref()`/`refresh()`, not numbers; `Number(id)` and `clearTimeout(id)` still work.
- Prefer `structuredClone` over JSON round-trips: it preserves Dates/typed arrays/cycles and `{ transfer }` detaches the source; 1.5 Rust port is up to 18x faster.
- `Blob`/`File` work as FormData/fetch bodies and with `URL.createObjectURL(blob)`; `Bun.file()` plus `writer()`/`image()` extensions are in `bun-file-io`.
- `navigator` has only `userAgent`, `platform`, `hardwareConcurrency`; `console` writes straight to stdout/stderr fds; `Blob` `endings` and stream BYOB readers are unsupported.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [URL, events, Blob/FormData, structuredClone & messaging](references/web-apis.md) — Open when using URL/URLSearchParams/URLPattern, AbortController/AbortSignal, EventTarget/CustomEvent, Blob/File/FormData, structuredClone, or MessageChannel/BroadcastChannel.
- [Streams, text encoding & byte codecs](references/streams-encoding.md) — Open when piping web streams, building streaming bodies, encoding/decoding text or base64/hex, or choosing direct streams, async generators or TextEncoderStream.
- [Globals, timers, console, navigator & missing browser APIs](references/bun-deviations.md) — Open when checking whether a browser global exists, handling timers (Timeout vs number), navigator/performance/console output, or porting browser code that assumes a DOM.

## Related skills

- `bun-net` (see-also) — `fetch`/`Request`/`Response`/`Headers`/`WebSocket` and `CompressionStream` extensions are documented in bun-net.
- `bun-file-io` (see-also) — `Bun.file()` is a path-backed File and the disk side of Blob/stream APIs.
- `bun-http` (see-also) — `Bun.serve()`, Response helpers, WebSocket server and HTMLRewriter.
- `bun-crypto` (see-also) — SubtleCrypto algorithm coverage, `Bun.password` and `CryptoHasher`.
- `bun-workers` (see-also) — Worker, `postMessage`, structured clone and MessagePort across threads.
