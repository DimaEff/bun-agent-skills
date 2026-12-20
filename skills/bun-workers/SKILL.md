---
name: bun-workers
description: "Bun workers: global `Worker` (preload, smol, ref/unref, events, blob/file/TS entrypoints), `postMessage` and `transferList`, `MessageChannel`/`MessagePort`, `BroadcastChannel`, `SharedArrayBuffer`/`Atomics`, `Bun.isMainThread`, `node:worker_threads`, and experimental `Bun.ModuleGraph`. Use when offloading CPU work to threads, moving data between threads/ports, running one app in multiple isolated module graphs, or migrating Node `worker_threads` code."
---

# Workers, threads & isolation

Bun's web-standard Worker, shared-memory and messaging primitives, node:worker_threads compatibility, and Bun.ModuleGraph for in-process app instances.

## Rules

- `Worker` is documented as experimental (especially termination); pin down lifecycle with `close`/`error` handlers and tests before relying on it.
- Create workers with `new Worker(new URL("./worker.ts", import.meta.url).href)`; string specifiers resolve from the project root/cwd, not the importing file. String `file://` URLs fail in `node:worker_threads` (use a URL object or `./path`).
- In worker code set `self.onmessage` (and declare `self: Worker`) synchronously before the first top-level await; startup messages delivered before a handler exists are dropped. Install the main-thread worker listener immediately after construction.
- Prefer transferring `ArrayBuffer`/`MessagePort` via `transferList`; an object holding a port still must list that port or it throws `DataCloneError`. Transferring moves ownership, cloning copies.
- Workers are ref'd by default; call `worker.unref()` (or `new Worker(url, { ref: false })`) to let Bun exit even with message listeners attached; `ref()` re-pins it. A ref'd worker still needs an active listener/handle to do work.
- Inside a worker `process.exit()` does not kill the main thread; use `Bun.isMainThread` instead of guessing and `process.on("worker", ...)` to audit worker creation.
- `Bun.ModuleGraph` gives each graph fresh module state/timers/I/O, but shares `globalThis`, `process` (unless replaced via `globals`), plugins, native addons, http/https global agents and `node:diagnostics_channel`; not a security sandbox and `dispose()` is silent.
- AsyncLocalStorage context does not propagate into MessagePort, BroadcastChannel or Worker events (compat docs); pass context explicitly in messages.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [Workers: creation, messaging & lifecycle](references/workers.md) — Creating a Worker, passing options, posting messages, handling open/close/error events, terminating, or keeping workers ref'd/unref'd.
- [Messaging, shared memory & channels](references/shared-memory.md) — Transferring ports or ArrayBuffers, sharing memory via SharedArrayBuffer/Atomics, broadcasting across threads/tabs, or choosing transferList vs clone.
- [node:worker_threads compatibility](references/worker-threads-compat.md) — Porting Node code using node:worker_threads: Worker class options, parentPort, workerData, SHARE_ENV, setEnvironmentData, receiveMessageOnPort.
- [Bun.ModuleGraph (in-process app instances)](references/module-graph.md) — Running multiple isolated instances of an app inside one process with fresh module state/timers/I/O, observing errors, or disposing an instance cleanly.

## Related skills

- `bun-code` (see-also) — Worker URL anchoring uses `import.meta.url`; `Bun.argv`/`env` and runtime helpers live there.
- `bun-shell` (see-also) — Processes via `Bun.spawn`/`Bun.$` are the alternative to threads for isolation and crashes.
- `bun-build` (see-also) — Bundling worker entrypoints (`bun build --target bun`) and build-time code paths belong to bun-build.
- `bun-frontend` (see-also) — Browser Workers (`?worker`, `import.meta.glob`) are frontend bundler features, not Bun's server Worker.
- `bun-node-compatibility` (see-also) — Node module parity (`node:worker_threads`, `node:async_hooks`) status is tracked there.
