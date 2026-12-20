---
name: bun-ssr
description: "Bun's fullstack HTML lifecycle: importing HTML files as Bun.serve routes, HTML bundling, React SSR with renderToReadableStream and hydrateRoot, framework-agnostic SSR patterns, development mode (HMR, browser console echo, error overlay, allowedHosts), and production behavior (AOT vs runtime bundling, 1.5 production defaults). Use when serving HTML from Bun, building a fullstack app without a framework, server-rendering React in Bun, configuring HMR or dev-server host checks, debugging the dev error overlay or 403 Host errors, or deciding between `bun build` AOT bundling and runtime bundling in production."
---

# Bun SSR & fullstack lifecycle: HTML imports, React SSR, dev vs production

HTML imports as Bun.serve routes, React server rendering and hydration, the fullstack development server (HMR, console, error overlay, allowedHosts) and 1.5 production defaults.

## Rules

- Bun has no built-in SSR framework: render components yourself (e.g. `react-dom/server`'s `renderToReadableStream`) and return the stream as `text/html` from a route or fetch.
- Import HTML files directly (`import page from './index.html'`) and mount them as route values; add a wildcard route returning the page for SPA fallback.
- Bun 1.5 defaults `Bun.serve` to production: run `bun --hot server.ts` or set `development: true` for HMR, unminified HTML bundles, source maps and the error overlay.
- Serialize hydration props into the HTML (e.g. a JSON `<script>` tag) and call `hydrateRoot` from the client entry script referenced by the imported HTML page.
- Prefer ahead-of-time bundling (`bun build --target=bun --production --outdir=dist ./src/index.ts`) for deploys; runtime bundling bundles lazily on first request and caches in memory until restart.
- For ngrok/LAN testing in dev set `development.allowedHosts` (or bunfig `[serve.static] allowedHosts`); non-allowed Hosts get 403 on HTML routes and HMR.
- Configure HTML bundler plugins, env inlining, sourcemaps and CSS targets through bunfig `[serve.static]`; see bun-config for the settings and bun-frontend for static HTML dev serving.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [HTML imports & HTML routes](references/html-imports.md) — Importing an HTML file into a Bun server, mounting HTML routes, SPA fallback, and understanding what the HTML bundler processes.
- [React SSR & hydration in Bun](references/react.md) — Server-rendering React components with renderToReadableStream, hydrating them in a client entry, or building framework-agnostic SSR on Bun.
- [Development vs production lifecycle](references/dev-prod.md) — Enabling dev mode, configuring HMR/console/allowedHosts, understanding 1.5 production defaults, the dev error overlay, and AOT vs runtime HTML bundling.

## Related skills

- `bun-http` (requires) — Bun.serve routes, fetch handlers, error handler and server options that HTML imports plug into.
- `bun-config` (see-also) — bunfig [serve.static] plugins, env, sourcemap and cssTarget settings.
- `bun-build` (requires) — Bun.build / bun build flags used for AOT bundling of server and HTML entries.
- `bun-frontend` (see-also) — Client-side HTML/CSS/JS processing and `bun ./index.html` static dev server.
- `bun-backend` (see-also) — Production deploy routine, graceful shutdown and runtime watch/hot modes.
