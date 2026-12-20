---
name: bun-shell
description: "Shell scripting in Bun with `$` from \"bun\", shell built-ins and syntax (pipes, redirects, globs, env, command substitution, .sh files, `bun exec`), ShellOutput/ShellError handling, spawning child processes with Bun.spawn and Bun.spawnSync (stdio, timeout, AbortSignal, maxBuffer, cgroups, IPC, resourceUsage), Bun.Terminal PTYs, and Bun.which. Use when writing shell commands with Bun.$, running .sh scripts with bun, handling a non-zero exit or ShellError, spawning or killing a child process, wiring stdio streams, using Bun.spawnSync, sending IPC messages, allocating a PTY/terminal, or replacing node:child_process or npm shell helpers like zx and rimraf."
---

# Bun Shell, subprocesses, and PTY terminals

Shell scripting with the Bun.$ tagged template plus low-level process control via Bun.spawn/Bun.spawnSync, IPC, and Bun.Terminal.

## Rules

- Import `{ $ }` from "bun"; interpolated template values are escaped as single literal arguments. Never build commands by string concatenation; use `${{ raw: "..." }}` only for trusted syntax.
- Await `$`...` directly for `{ stdout, stderr, exitCode }` Buffers, or call `.text()/.json()/.lines()/.blob()/.bytes()/.arrayBuffer()` (these also quiet echoing). A non-zero exit throws `$.ShellError` unless you use `.nothrow()` or `$.throws(false)`.
- 1.5 breaking change: `A=1 cmd` sets A only for that one command - use `export A=1` to persist; `export A` now exports its current value; unclosed quotes like `echo Don't` are a parse error (also Windows package.json scripts).
- Prefer Bun.spawn/Bun.spawnSync over node:child_process: posix_spawn(3), docs benchmark spawnSync 60% faster than Node. Defaults: spawn stdio [ignore, pipe, inherit] (stderr inherits, so pass stderr: "pipe" to read it); spawnSync [ignore, pipe, pipe].
- A child's default env is process.env as it was at launch - pass `process.env` explicitly after runtime mutations. Use timeout/killSignal, signal (AbortSignal), or maxBuffer instead of hand-rolled kill timers.
- For IPC with Node.js children set `serialization: "json"`; the default `"advanced"` supports structured-clone types only between Bun processes.
- For interactive programs pass `terminal: { cols, rows, data }` or a reusable `new Bun.Terminal(...)` to Bun.spawn; proc.stdin/stdout/stderr are then null and you use proc.terminal. Bun.spawnSync rejects `terminal`.
- Package.json scripts use the system shell by default on POSIX (see bun-run --shell=bun). `bun ./script.sh` runs a .sh file in Bun Shell cross-platform; `bun exec "..."` runs a Bun Shell command string.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [Bun.$ shell API, output, errors, and scripts](references/shell.md) — Writing shell commands with the $ tagged template: awaiting results, reading stdout, handling errors, setting env/cwd, escaping/expanding args, or running .sh scripts with bun.
- [Bun Shell syntax: redirects, pipes, globs, substitution, env](references/shell-syntax.md) — Using bash-like syntax in $ templates or .sh scripts: piping, redirects to files or JS objects, command substitution, env variables/exports, and globs.
- [Subprocesses: Bun.spawn, Bun.spawnSync, IPC, Bun.which](references/processes.md) — Spawning child processes, wiring stdio, handling exit codes/signals, timeouts, AbortSignal, maxBuffer, cgroups, IPC, resource usage, or locating executables.
- [PTY terminals (Bun.Terminal)](references/terminal.md) — Running interactive or TTY-aware programs, driving a terminal with write/resize/raw mode, termios flags, or spawning with a reusable PTY.

## Related skills

- `bun-run` (see-also) — Needed to run .sh files, `bun exec`, and package.json scripts with --shell=bun.
- `bun-file-io` (see-also) — Bun.file targets are valid shell redirects and Bun.spawn stdin/stdout; FileSink streams.
- `bun-web-apis` (see-also) — Response, Blob, ReadableStream and BufferSource values pipe into Bun.$ and Bun.spawn stdin.
- `bun-node-compatibility` (see-also) — Bun.spawn replaces node:child_process; --bun forces node-shebang CLIs onto Bun.
- `bun-config` (see-also) — bunfig [run] shell/bun/silent set package-script defaults; env file loading lives there.
