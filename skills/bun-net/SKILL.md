---
name: bun-net
description: "Bun networking APIs and extensions on top of web standards. Use when making HTTP requests with fetch, configuring fetch proxies/TLS/Unix sockets/timeouts/redirects/decompression/keep-alive, creating a Bun.FetchSession connection pool, preconnecting or prefetching DNS, opening TCP/TLS/Unix/UDP servers or clients with Bun.listen/Bun.connect/Bun.udpSocket, connecting a WebSocket client with custom headers/TLS/proxy or pause/resume backpressure, resolving DNS records or tuning DNS caching/Happy Eyeballs, compressing data with Bun.gzipSync/Bun.deflateSync/Bun.zstdCompressSync/CompressionStream/DecompressionStream, or porting node:http, node:https, node:net, node:tls, node:dns or node:zlib code to Bun 1.5."
---

# Bun networking: fetch, sockets, WebSocket client, DNS & compression

Bun's networking stack: fetch and its Bun options (proxy, TLS, Unix sockets, timeouts, sessions, connection pooling), raw TCP/TLS/Unix/UDP sockets, the WebSocket client, DNS resolver and caching, plus built-in gzip/deflate/zstd/CompressionStream codecs and node:http/net/tls/dns/zlib compatibility.

## Rules

- Prefer global `fetch()` for HTTP: Bun options (`proxy`, `tls`, `unix`, `timeout`, `compress`, `session`) go on `fetch(url, init)`, never on `Request`.
- Use `new Bun.FetchSession(...)` for an isolated TLS/proxy/keep-alive pool or reusable `checkServerIdentity`; close with `session.close()` or `using`.
- `timeout` is a socket-idle limit, not a deadline — pair with `AbortSignal.timeout(ms)`; check `error.code` (`ECONNREFUSED`, …) and `ERR_PROXY_TUNNEL`.
- Proxy env vars are honored by default: use `proxy: false` or `respectNoProxy: false` to opt out; `NO_PROXY` accepts `*`, CIDR, host:port; `unix` ignores proxies.
- WebSocket client: pass Bun's options object as the 2nd arg (`{ headers, protocols, tls, proxy, perMessageDeflate }`); use `pause()`/`resume()` for backpressure.
- Raw sockets: `Bun.listen` shares one handler set across sockets (`socket.data` per socket); `write()` is unbuffered — resend unsent bytes on `drain`; `reload()` works with `--hot`.
- Compression: `Bun.gzipSync`/`deflateSync`/`zstd*` are one-shot; use `CompressionStream`/`DecompressionStream` for streaming brotli/zstd; no `Bun.brotli*` helpers.
- DNS: `Bun.dns.lookup()` takes `backend` (`c-ares`/`system`/`getaddrinfo`); `resolve()` returns TTLs; `prefetch()`/`fetch.preconnect()` warm the cache; 1.5 Happy Eyeballs.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [fetch, FetchSession & Request/Response/Headers](references/fetch.md) — Open when making HTTP requests, configuring proxies/TLS/Unix sockets/timeouts/redirects/decompression/compression/keep-alive, managing pools, or porting node:http client code.
- [Raw TCP, TLS, Unix & UDP sockets](references/sockets.md) — Open when building low-level TCP/TLS/Unix/UDP servers or clients, tuning socket backpressure/timeouts, hot-reloading handlers, or porting node:net/node:tls code.
- [WebSocket client](references/websocket.md) — Open when connecting to a WebSocket server from Bun, sending custom headers, proxying or customizing TLS, using ping/pong/binaryType, or applying pause()/resume() backpressure.
- [DNS, Happy Eyeballs, compression codecs & node:dns/node:zlib compat](references/dns-compression.md) — Open when resolving hostnames or tuning DNS caching/Happy Eyeballs, choosing sync vs streaming compression, using brotli/zstd, or porting node:dns/node:zlib code.

## Related skills

- `bun-file-io` (see-also) — `Bun.file()` request bodies and TLS `key`/`cert`/`ca` values are BunFile objects.
- `bun-http` (see-also) — `Bun.serve()` HTTP/WebSocket server, HTMLRewriter and server-side Response conventions.
- `bun-node-compatibility` (see-also) — Broader Node module compatibility details for node:http, node:net, node:tls, node:dns and node:zlib.
- `bun-s3` (see-also) — `s3://` URLs and S3 options in `fetch()` are documented in bun-s3.
- `bun-code` (see-also) — `Bun.readableStreamTo*` and `Bun.inspect` helpers useful when inspecting responses and sockets.
