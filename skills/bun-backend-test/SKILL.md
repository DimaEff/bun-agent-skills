---
name: bun-backend-test
description: "Backend integration testing with `bun test`: starting real `Bun.serve` test servers on port 0 with beforeAll/afterAll or `test.extend` fixtures, HTTP/WebSocket/streaming tests over `fetch(new URL(path, server.url))`, route handler calls and `server.fetch` caveats, per-test `new Database(\":memory:\")` and `Bun.SQL(\"sqlite://:memory:\")`, temp SQLite files, `aroundEach` transaction rollbacks, `mock.module(\"bun:sqlite\")`, hoisted external-service mocks, fake upstream HTTP servers, `vi.stubGlobal(\"fetch\")`, env isolation and `.env.test`, per-worker `BUN_TEST_WORKER_ID`/`JEST_WORKER_ID`/`VITEST_*` resources, `--isolate=modules`, API JSON snapshots and `Bun.cron` fake-timer tests. Use when writing backend API, database, queue, cron or external-service integration tests in Bun, or fixing port/DB/mock leakage in test suites. Core runner APIs live in bun-test."
---

# Backend integration testing with bun test

Backend testing patterns on bun test: ephemeral Bun.serve test servers and WebSockets, in-memory SQLite/Bun.SQL databases, test.extend fixtures, external-service mocks, per-worker isolation, and API snapshots.

## Rules

- Start real servers with `Bun.serve({ port: 0, ... })` and read `server.port`/`server.url`; stop them with `server.stop(true)` in `afterAll` or use a `test.extend` server fixture (1.5).
- Test HTTP routes over the network with `fetch(new URL(path, server.url))`; `server.fetch(req)` only runs the `fetch` handler and bypasses `routes`.
- Route handlers receive `(req, server)`; test WebSockets by upgrading with `server.upgrade(req)` and awaiting open/message on a `ws://localhost:<port>/...` client.
- Prefer `new Database(":memory:")` or `new Bun.SQL("sqlite://:memory:")` per test via beforeEach or `test.extend`; for shared DBs use unique temp files or async-capable rollback wrappers (`aroundEach`), never sync `db.transaction` around async tests.
- Under `--parallel`, derive DB names, ports and temp paths from `BUN_TEST_WORKER_ID`/`JEST_WORKER_ID`/`VITEST_*`; keep shared server state serial (`test.serial`) or per-test.
- Mock external services with hoisted `vi.mock`/`jest.mock` + `vi.hoisted` (1.5), preload `mock.module`, or a local fake `Bun.serve`; never hit real external services, and don't expect `mock.module("bun")` to replace global `Bun.SQL`.
- Use `--isolate` or `--isolate=modules` (1.5) when DB pools/singletons leak across files; with modules mode changes to built-in module exports still persist across files.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [Bun.serve test servers, HTTP/WebSocket/streaming tests and server fixtures](references/http-testing.md) — Open when testing APIs or WebSockets with Bun.serve, choosing beforeAll/afterAll vs test.extend server fixtures, using port 0 and server.url, hitting server.fetch/routes directly, testing streaming or request IP, handling concurrent integration tests/timeouts, or running preload setup.
- [Databases, fixtures, external-service mocks, isolation and API snapshots](references/data-and-services.md) — Open when testing SQLite/Bun.SQL with :memory: or temp files, creating DB fixtures or transaction wrappers, mocking bun:sqlite or external SDKs, stubbing fetch or faking upstream servers, isolating env vars, running per-worker resources, using --isolate=modules, snapshotting API responses, or testing Bun.cron.

## Related skills

- `bun-test` (requires) — Core runner, hooks, fixtures, expect matchers, mocks, fake timers and snapshots used by backend tests.
- `bun-http` (see-also) — Bun.serve, routes, WebSockets and fetch API details used by the test-server patterns.
- `bun-sqlite` (see-also) — bun:sqlite Database/Statement API for :memory: test databases and sync transaction caveats.
- `bun-sql` (see-also) — Bun.SQL tagged-template API and SQLite/Postgres/MySQL clients used in integration tests.
- `bun-backend` (see-also) — Backend application architecture, env handling and server conventions that tests exercise.
