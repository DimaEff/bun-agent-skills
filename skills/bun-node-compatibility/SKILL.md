---
name: bun-node-compatibility
description: "Node.js compatibility on Bun 1.5: every node: builtin module and Node global with status, caveats and Bun-native replacements, plus the tools to check compatibility (bun --bun, bunx --bun, bun run --bun, bun test with node:test/Jest/Vitest, bun build --target=node|bun, bun pm trust, trustedDependencies, --no-addons, exports \"bun\" condition, Node-API addons). Use when porting a Node.js app or package to Bun, asking whether node:fs/crypto/http/sqlite/test/worker_threads works, running node:test, Jest or Vitest suites with bun test, debugging node-gyp postinstall scripts, checking process.versions.bun or typeof Bun, validating conditional exports, or upgrading to Bun 1.5 breaking changes (production defaults, async assertions, hoisted mocks, Vitest semantics, CSS targets, top-level await exit 13)."
---

# Node.js compatibility and how to check it

Node.js compatibility on Bun 1.5: per-module status and Bun replacements, compatibility-checking tools, 1.5 additions and breaking changes, and ready-to-run diagnostic commands.

## Rules

- Check the official table at https://bun.sh/docs/runtime/nodejs-compat first, but trust the local runtime (bun -e probes) when they disagree: Bun 1.5.0 reports Node 26.12.1, and `util.diff()` works at runtime while the table still marks it missing.
- Prefer Bun-native APIs in new code: Bun.file/Bun.write, Bun.spawn/Bun.$, Bun.password/Bun.CryptoHasher, Bun.serve, Bun.listen/Bun.connect, bun:sqlite, bun test, Web Worker API; keep node: modules when sharing code with Node.js.
- Detect Bun with process.versions.bun or typeof Bun !== "undefined" (needs @types/bun for TS); process.versions.node is 26.12.1 under Bun, so do not infer Node from it.
- bun --bun (alias -b) and bunx --bun symlink node to Bun on PATH and force #!/usr/bin/env node CLIs onto Bun; without them Bun uses system node. CLIs run with --bun do not autoload .env.
- bun install blocks lifecycle scripts by default; review with bun pm untrusted, then run bun pm trust <pkg> [--all] [--dry-run] or declare trustedDependencies (defining it replaces the default allow list).
- Check portability both ways: bun build --target=node picks the "node" export condition and must run under Node; --target=bun picks "bun" and is not portable. Run node -e vs bun -e probes for behavior diffs.
- Native addons: Node-API/`.node` loading, the libuv subset and `--no-addons` are covered in bun-ffi; keep the `bun --no-addons check` diagnostic here.
- Upgrading to 1.5 breaks some assumptions: Bun.serve() and bun build default to production, async assertions need await, vi.mock/jest.mock are hoisted, "vitest" imports use Vitest semantics, CSS targets are Chrome 111/Firefox 114/Safari 16.4, unsettled top-level await exits with code 13.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [Checking compatibility: tools and approaches](references/checking-compatibility.md) — When auditing whether a Node.js app, package or CLI works on Bun, forcing a CLI onto Bun, checking native addons or lifecycle scripts, or running node:test/Jest/Vitest suites.
- [node: modules and Node globals: status, caveats and Bun replacements](references/node-modules.md) — When checking whether a specific node: builtin or Node.js global works on Bun, what its caveats are, and which Bun-native API to use instead.
- [Bun 1.5: Node compatibility additions and breaking changes](references/upgrading-to-1-5.md) — When upgrading to Bun 1.5, auditing breakage risk in existing servers/builds/tests, or looking for Node.js APIs added in 1.4.1-1.5.0.
- [Diagnostic commands](references/diagnostic-commands.md) — When you need a ready-to-run command to check versions, node: module importability, conditional exports, lifecycle script state or cross-runtime behavior.

## Related skills

- `bun-run` (see-also) — Owns bun run, --bun flag semantics, --preload/--require aliases and top-level await exit code 13.
- `bun-package-manager` (see-also) — Owns bun install, lifecycle scripts, trustedDependencies, bun pm trust/untrusted and bunx.
- `bun-test` (see-also) — Detailed bun test API, matchers, mocks and node:test/Jest/Vitest migration mechanics.
- `bun-build` (see-also) — Full bun build options: targets, conditions, production/development defaults and CSS targets.
- `bun-ffi` (see-also) — bun:ffi, N-API/native addon loading and bun:jsc profiling details.
