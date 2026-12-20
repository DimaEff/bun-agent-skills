---
name: bun-backend
description: "Backend operations for Bun servers: graceful shutdown with process signals and server.stop(), scaling across CPU cores with reusePort + Bun.spawn or node:cluster, scheduling with in-process Bun.cron() jobs and OS-level crontab/launchd/Task Scheduler registration, and production runtime concerns (1.5 production defaults for Bun.serve and bun build, server bundling and Docker, --watch vs --hot, idle CPU and memory behavior). Use when shutting down a Bun server cleanly on SIGTERM/SIGINT, running multiple processes, scheduling recurring tasks inside or outside Bun, preparing a production build/container, or choosing watch vs hot reload and diagnosing idle resource usage."
---

# Bun backend operations: shutdown, scaling, cron & production runs

Operating Bun HTTP services: graceful shutdown signals, multi-process scaling with reusePort or node:cluster, in-process and OS-level Bun.cron jobs, and 1.5 production defaults, bundling, watch/hot modes and idle resource behavior.

## Rules

- Register SIGINT/SIGTERM handlers that `await server.stop()` then `process.exit(0)`; graceful stop finishes in-flight requests and closes idle keep-alive connections, while `stop(true)` terminates immediately.
- Use `--watch`/`--hot` only in development; production runs should use `bun build --target=bun --production` output or plain `bun server.ts` (Bun 1.5 defaults servers and builds to production).
- On Linux, scale across cores with `reusePort: true` plus one process per CPU; do not rely on `development: false` to enable reusePort in 1.5.
- In-process `Bun.cron()` jobs keep the process alive until `job.stop()` or `job.unref()`; runs never overlap and jobs are re-registered under `--hot`.
- OS-level `Bun.cron(path, schedule, title)` schedules scripts outside your process via crontab/launchd/Task Scheduler; use `scheduled(controller)` default exports and `Bun.cron.remove(title)` to clean up.
- Validate expressions with `Bun.cron.parse()` and pass `tz` explicitly for DST-sensitive schedules; invalid expressions throw TypeError and no-match returns null.
- Keep logging config and env loading in bunfig/.env files owned by bun-config and bun-run; `--console-depth` (default 2) or `console.depth` controls inspection depth.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [Graceful shutdown & process signals](references/shutdown.md) — Stopping a Bun server cleanly on SIGINT/SIGTERM, flushing on exit, and controlling the signal watch mode sends to workers.
- [Scaling across CPU cores: reusePort & node:cluster](references/scaling.md) — Running multiple Bun server processes on one machine, binding several processes to one port, or migrating Node cluster apps to Bun.
- [Scheduling with Bun.cron: in-process & OS-level](references/cron.md) — Scheduling recurring jobs in a Bun process or installing OS-level jobs via crontab, launchd or Task Scheduler, parsing expressions and removing jobs.
- [Production runtime: 1.5 defaults, bundling, watch/hot & idle resources](references/runtime.md) — Deploying a Bun server, deciding watch vs hot reload, building a production bundle, and understanding 1.5 production defaults and idle CPU/memory behavior.

## Related skills

- `bun-http` (requires) — Bun.serve server.stop(), reusePort, WebSocket close behavior and error handling used by these ops.
- `bun-ssr` (see-also) — Fullstack HTML routes and the dev/production mode matrix behind 1.5 defaults.
- `bun-config` (see-also) — bunfig.toml settings such as serve.static, console.depth and env handling.
- `bun-build` (see-also) — bun build/Bun.build flags for production server bundles and AOT HTML builds.
- `bun-compile` (see-also) — Standalone executables with bun build --compile (OS-level Bun.cron registration throws in them).
