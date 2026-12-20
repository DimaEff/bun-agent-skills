---
name: bun-test
description: "Covers the `bun test` runner and `bun:test` module: `test`/`it`/`describe`, test modifiers, parametrized tests, hooks (`beforeAll`/`beforeEach`/`afterEach`/`afterAll`/`aroundEach`/`aroundAll`), `test.extend` fixtures, test context, `expect` matchers and asymmetric matchers, `expect.poll`/`expect.soft`, `expectTypeOf`, function/module mocks (`mock`, `jest`, `vi`, `mock.module`, hoisted `vi.mock`), spies, stubs, fake timers and `setSystemTime`, snapshots (`.snap`, inline, file snapshots), isolation (`--isolate`, `--isolate=modules`, `--parallel`), sharding/timings, filtering, retries, rerun-each, randomize/seed, bail, watch, coverage, JUnit/dots reporters, `--globals=vitest`, and Vitest/Jest compatibility. Use when writing or running tests with `bun test`, importing from `bun:test` or `vitest` under Bun, fixing test failures, mocking modules or timers, updating snapshots, configuring coverage/CI reports, or migrating from Jest or Vitest."
---

# Bun test runner

Core bun test runner: test/describe API, lifecycle hooks, fixtures, expect matchers, mocks, fake timers, snapshots, CLI flags, coverage, reporters, and Vitest/Jest compatibility.

## Rules

- Import `test`, `expect`, `describe` and hooks from `bun:test`; in 1.5 a file importing from `"vitest"` gets Vitest semantics automatically, and `--globals=vitest` injects Vitest globals everywhere.
- Await async assertions (`.resolves`, `.rejects`, async `toThrow`) in 1.5; code after an unawaited one runs before it, though the test still waits for the assertion before finishing.
- Top-level `vi.mock`/`jest.mock` are hoisted above imports in 1.5; use `vi.hoisted()` for factory variables, and `mock.module()` when a mock must not be hoisted.
- By default files share one global and module registry; use `--isolate`, `--isolate=modules`, or `--parallel` when files leak global/module/DOM state.
- Use `test.extend` fixtures (1.5) for per-test resources and `aroundEach` for wrapping setup/teardown; fixture teardown runs in reverse order after `afterEach`.
- Persistent runner options (`environment`, `preload`, `coverageThreshold`, `globals`) live in `bunfig.toml [test]`; `bun test` does not read `vitest.config.ts`.
- For DOM/Testing Library setup use `bun-frontend-test`; for Bun.serve/SQLite integration patterns use `bun-backend-test`; for bunfig details use `bun-config`.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [Writing tests, lifecycle hooks, fixtures and Vitest imports](references/runner.md) — Open when defining tests/describes, parametrizing with each/for, using modifiers, retries, timeouts, hooks, aroundEach/aroundAll, test.extend fixtures, test context, or importing from `vitest`.
- [Expect matchers, assertions, snapshots and type testing](references/expect.md) — Open when choosing matchers, using not/resolves/rejects/asymmetric matchers, expect.poll or expect.soft, custom matchers/equality testers, assertion counting, expectTypeOf, or snapshot matchers and serializers.
- [Mocks, spies, module mocking, Vitest compatibility and fake timers](references/mocks-timers.md) — Open when creating mock functions or spies, mocking modules/packages with mock.module/vi.mock/jest.mock, using vi.hoisted/stubs/waitFor, controlling cleanup, or using fake timers and setSystemTime.
- [CLI flags, coverage, reporters, runtime behavior and configuration pointers](references/cli-runtime.md) — Open when running bun test from the CLI or CI: discovery/filtering, isolation/parallel/shard/timings, coverage and thresholds, JUnit/dots reporters, --check/--aot/--globals/--react-compiler, or runtime env/timeout/error behavior.

## Related skills

- `bun-config` (see-also) — bunfig.toml [test] configures preload, environment, globals, coverage thresholds, reporters and mock cleanup defaults.
- `bun-frontend-test` (see-also) — DOM environments (jsdom/happy-dom), Testing Library preloads and component test setup build on bun test.
- `bun-backend-test` (see-also) — Integration patterns for Bun.serve test servers, :memory: SQLite and external-service mocks use bun test hooks/fixtures.
- `bun-node-compatibility` (see-also) — node:test, Jest/Vitest runner migration details and Node compatibility behavior under bun test.
- `bun-tools` (see-also) — `bun test --check` integrates with bun check/type checking and developer tooling workflows.
