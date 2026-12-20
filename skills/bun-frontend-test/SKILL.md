---
name: bun-frontend-test
description: "Frontend testing with `bun test`: built-in `jsdom` and `happy-dom` environments (`--environment`, bunfig `[test].environment`, `@vitest-environment`/`@jest-environment` comments and options), shared windows vs `--isolate`/`--isolate=modules`, Testing Library and `@testing-library/jest-dom` preloads, matcher TypeScript declaration merging, fake timers with `waitFor`, DOM snapshots, custom elements and event tests, Svelte plugin preloads, and migration from Jest/Vitest frontend configs. Use when testing React/Vue/Svelte components, configuring jsdom or happy-dom under Bun, wiring Testing Library + jest-dom matchers, debugging missing `document`/`window` globals, fixing `screen` query or preload-order errors, or migrating frontend Jest/Vitest setups to bun test. For core matchers, hooks, mocks and snapshots see bun-test."
---

# Frontend and DOM testing with bun test

Frontend testing patterns on bun test: built-in jsdom and happy-dom environments, per-file environment comments, Testing Library preloads and jest-dom matchers, and Vitest/Jest migration plus DOM isolation.

## Rules

- On Bun 1.5 prefer `bunfig.toml [test] environment = "happy-dom" | "jsdom"` or `bun test --environment=...` over manual GlobalRegistrator preloads; only `node`, `jsdom` and `happy-dom` are supported.
- Override per file with `// @vitest-environment jsdom` anywhere in the file, `/** @jest-environment jsdom */` only as a top docblock, and `// @vitest-environment node` to opt out of DOM.
- Set preloads as an array of files (`happydom.ts` before `testing-library.ts`, or `environment` + matchers preload); if combining in one file, `await import()` Testing Library after `GlobalRegistrator.register()`.
- Extend `expect` with `@testing-library/jest-dom/matchers` in a preload, run `cleanup()` in `afterEach`, and add `TestingLibraryMatchers` declaration merging to `bun:test` for TypeScript.
- Files with the same env/options share one window by default; use `--isolate=modules` (1.5) for speed with fresh windows/modules per file, or `--isolate` when mixed environments share DOM libraries or leak globals.
- With Vitest-style imports there is no `jest` global, so Testing Library `waitFor` won't advance fake timers; pass `shouldAdvanceTime: true` or use real timers.
- `bun test` does not read `vitest.config.ts`; map environment/globals/preload/restoreMocks to bunfig `[test]` and do not expect Vitest browser mode, `bench`, in-source tests or Chai chains.
- A manual `@happy-dom/global-registrator` preload leaks `document` into later files — even `// @vitest-environment node` ones, with or without `--isolate`; the built-in `environment` values switch DOM off for node files correctly.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [Built-in jsdom/happy-dom environments, comments, options and DOM realm behavior](references/dom-environments.md) — Open when configuring DOM environments via CLI/bunfig or environment comments, passing environment options, debugging shared windows, jsdom realms/timers/errors, DOM snapshots, or TypeScript DOM types.
- [Testing Library, jest-dom matchers, preloads and component patterns](references/testing-library.md) — Open when setting up @testing-library/react/jest-dom, fixing preload order or screen query errors, typing jest-dom matchers, using fake timers with waitFor, cleaning up DOM, testing custom elements/events, or testing Svelte components.
- [Vitest/Jest frontend migration and DOM isolation strategies](references/migration-and-isolation.md) — Open when migrating frontend Vitest or Jest configs to bun test, enabling Vitest globals, adding Jest global types, or choosing --isolate/--isolate=modules/--parallel for component suites.

## Related skills

- `bun-test` (requires) — Core runner, expect matchers, mocks, fake timers and snapshots used by all frontend test setups.
- `bun-config` (see-also) — bunfig.toml [test] carries environment, preload, globals and mock cleanup options for DOM tests.
- `bun-frontend` (see-also) — Frontend app development conventions and React/SSR behavior that component tests exercise.
- `bun-ssr` (see-also) — Server-side rendering and hydration tests need node environment vs DOM environment distinctions.
