---
name: bun-http
description: "Bun's built-in HTTP server stack: Bun.serve options and server object, routes API (typed params, static Responses, directory routes), WebSockets (upgrade, pub/sub, compression, backpressure, pause/resume), cookies (Bun.Cookie, Bun.CookieMap, req.cookies), Bun.CSRF, streaming/SSE, HTMLRewriter, FileSystemRouter, TLS, HTTP/2 and HTTP/3. Use when building an HTTP server with Bun.serve, handling routes or BunRequest params, upgrading to WebSockets, setting cookies or CSRF tokens, streaming responses or SSE, rewriting HTML with HTMLRewriter, Next.js-style page matching, enabling TLS or HTTP/2, or debugging 413/404/403/500 responses in Bun."
---

# Bun HTTP servers, routing, WebSockets, cookies & HTML rewriting

Bun's built-in server stack: Bun.serve options and server object, routes API, WebSockets, cookies and CSRF, streaming/SSE, HTMLRewriter, FileSystemRouter, TLS, HTTP/2 and HTTP/3.

## Rules

- Declare routes in `Bun.serve({ routes })` and keep `fetch` as the fallback for unmatched requests.
- Bun 1.5 defaults `Bun.serve` to production: use `bun --hot`, `--watch` or `development: true` for dev; `NODE_ENV=development` alone does not enable dev mode.
- Use `new Response(Bun.file(path))` for per-request files (Range/Last-Modified) and `{ dir }` routes for static trees; static `Response` route values are cached for the server lifetime.
- Validate the `Origin` header before `server.upgrade()` when authenticating WebSockets via cookies; use `ws.pause()`/`ws.resume()` for backpressure.
- In routes, mutate `req.cookies` (`CookieMap`) and Bun applies `Set-Cookie` automatically; `delete()` emits an expired cookie.
- Pass the same `sessionId` (and a shared `secret` across servers) to both `Bun.CSRF.generate()` and `Bun.CSRF.verify()`.
- For SSE call `server.timeout(req, 0)` to disable the default 10s idle timeout; return an async generator or `ReadableStream` body.
- Use the `error(error)` handler for custom 500 Responses; escape message/stack text with `Bun.escapeHTML()` and check `this.development`.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [Bun.serve: server, options & lifecycle](references/serve.md) — Configuring ports, Unix sockets, TLS, HTTP/2/3, timeouts, request limits, error handler, server methods and metrics.
- [Routes API, BunRequest & directory routes](references/routes.md) — Declaring routes, typed params, static Responses, per-method handlers, wildcards, directory routes, file responses and fetch fallback.
- [WebSockets on Bun.serve](references/websockets.md) — Upgrading HTTP requests, WebSocket handlers, sending and pub/sub, compression, backpressure, pause/resume, limits and closing sockets.
- [Streaming, SSE, cookies, CSRF, HTMLRewriter & FileSystemRouter](references/responses.md) — Streaming Response bodies, SSE endpoints, cookie and CSRF APIs, HTML rewriting with HTMLRewriter, Next.js-style route matching.

## Related skills

- `bun-web-apis` (see-also) — Request, Response, Headers, ReadableStream and Web APIs used by handlers.
- `bun-ssr` (see-also) — HTML imports as Bun.serve routes and the fullstack dev/production server.
- `bun-backend` (see-also) — Graceful shutdown signals, reusePort clusters, Bun.cron and production ops.
- `bun-file-io` (see-also) — Bun.file streaming and metadata used by file and directory routes.
- `bun-node-compatibility` (see-also) — node:http, node:http2 and node:tls server compatibility and migrations.
