---
name: bun-run
description: "The bun runner CLI: `bun <file>`, `bun run <script>`, script listing, pre/post hooks, `bun run --filter`, workspaces, --parallel/--sequential, `-e`/`-p`, stdin `-`, shebangs, --watch vs --hot, --check and --aot, --bun, --shell, --silent, --if-present, --preload, --conditions, --cwd, --env-file, auto-install and --install/--no-install, --prefer-offline/--prefer-latest, --smol, --inspect*/--inspect-wait, profiling and runtime flags, and exit codes including the 1.5 top-level-await exit code 13. Use when running a .ts/.js file or package.json script with bun, choosing between bun run and bun <name>, passing script arguments, running scripts across workspaces with --filter/--parallel, streaming code from stdin or using -e/-p, wiring watch or hot reload, type-checking with --check, running node CLIs under Bun with --bun, configuring env files/preloads/conditions, or debugging exit codes and top-level await behavior."
---

# Running files and scripts with bun

The bun CLI for executing TypeScript/JS files, package.json scripts, workspaces, one-liners, stdin, watch/hot modes, type checking, debugging, and module setup.

## Rules

- Flags before the command: `bun --watch run dev`, not `bun run dev --watch`. Arguments after a script name go to the script (a `--` separator is stripped and they land in process.argv.slice(2)).
- 1.5 breaking: a top-level await that can never settle now prints a warning and exits with code 13 (like Node.js); --watch and --hot are not affected. Servers and timers keep the process alive, signal listeners do not - use a timer if you need to stay alive.
- Resolution for `bun <name>` and `bun run <name>`: package.json script -> source file -> local node_modules/.bin -> system command; built-in bun commands win over same-named scripts, so use `bun run <script>` to force the script. ./paths and allowed extensions always run as files.
- Package scripts run in the system shell by default on POSIX (Bun Shell on Windows); pass --shell=bun for cross-platform syntax. 1.5 Bun Shell changes (A=1 scoped to one command, unclosed quotes error) apply to scripts run with --shell=bun.
- Use --watch for hard restarts (loses state) and --hot for in-process soft reloads (globalThis persists; require cache and ESM registry reset; full re-transpile). Bun.serve() defaults to production unless --watch/--hot is set (see bun-http).
- `bun run --check <file>` (or --watch --check) type checks before executing and needs @types/bun installed for Bun globals. --aot is experimental: it runs bun compile's checks and then runs the program from source.
- Auto-install only activates when no node_modules exists up-tree; `-i`/`--install=fallback` covers missing packages in a project that has node_modules, and --no-install fails fast with 'Cannot find package'. Auto-install is off when a security scanner is configured.
- Use --bun to force node-shebang CLIs and `node` commands onto Bun; pass --silent to hide echoed `$ command` lines. pre/post lifecycle hooks run automatically and a failing pre-script stops the chain, propagating its exit code.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [Package.json scripts, workspaces, and filtering](references/scripts.md) — Running or listing package.json scripts, lifecycle hooks, choosing the shell, forcing Node CLIs onto Bun, or running scripts across workspaces with --filter/--parallel.
- [Running files, one-liners, stdin, and module setup](references/files-and-eval.md) — Running .ts/.js files or shebang scripts, resolution order, stdin code, -e/-p, preloads, env files, conditions, auto-install flags, or module resolution options.
- [Watch, hot reload, type checking, AOT, debugger, and runtime flags](references/dev-and-debug.md) — Setting up watch or hot reload, type checking with --check, running --aot, using the inspector or profilers, or tuning other bun runtime/transpilation flags.
- [Exit codes, top-level await, and run pitfalls](references/troubleshooting.md) — Debugging why a bun run exited with a particular code, an unsettled top-level await keeping the process alive (or exiting 13), or arguments and flags going to the wrong place.

## Related skills

- `bun-shell` (see-also) — Bun Shell runs .sh files and `bun exec`; package scripts with --shell=bun use it.
- `bun-config` (see-also) — bunfig.toml [run] shell/bun/silent defaults and [install] auto/prefer settings drive bun run.
- `bun-package-manager` (see-also) — bun install populates the node_modules and lockfile that bun run and auto-install read.
- `bun-tools` (see-also) — `bun check` is the standalone type checker; bun test/build accept --check and --watch.
- `bun-frontend` (see-also) — Browser HMR and import.meta.hot live in the frontend skill; bun --hot is server-side soft reload.
