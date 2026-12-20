---
name: bun-ffi
description: "Native interop in Bun: bun:ffi dlopen/linkSymbols/CFunction/JSCallback, FFIType, CString, ptr, read, toArrayBuffer/toBuffer, viewSource and suffix; runtime C compilation with cc and --no-ffi-cc; Node-API .node addons via require()/process.dlopen/libuv and the bundler napi/.node loader; and bun:jsc serialize/deserialize, heap/GC stats, memory estimation, Math.random seed, JIT controls and profiling. Use when binding C/Rust/Zig libraries, passing pointers or callbacks, compiling C with cc, loading .node native addons, checking libuv exports, or measuring/profiling JavaScriptCore memory, GC and JIT behavior."
---

# Native bindings and JavaScriptCore internals

Call native libraries with bun:ffi, compile C at runtime with cc, load Node-API .node addons, and inspect the engine with bun:jsc.

## Rules

- bun:ffi is experimental; prefer Node-API .node addons for production native code.
- Use dlopen for shared libraries and linkSymbols/CFunction for raw function pointers; always call close() on Library and JSCallback, and never call a Library symbol after close() (it segfaults in 1.5).
- Declare C types precisely with FFIType strings; buffer_length only works with dlopen/linkSymbols/CFunction args, not cc(), viewSource or JSCallback.
- `cstring` args accept JS strings in dlopen and returns are copied to JS strings; C memory is unmanaged, so free it or register a deallocator.
- Use cc() with a C source file path; disable runtime compilation in untrusted environments with --no-ffi-cc or --no-addons (neither blocks dlopen/linkSymbols/CFunction).
- Load .node addons with require() or process.dlopen; ESM import of .node throws in Bun 1.5 despite a docs example showing it.
- bun:jsc values are engine-specific diagnostics; the serialize format is JSC-only and heapStats() counts need fullGC() before comparisons.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [bun:ffi core: dlopen, types, pointers, callbacks](references/ffi-core.md) — Open when calling native libraries from JS via bun:ffi: dlopen/linkSymbols/CFunction, FFIType, strings, pointers, callbacks, viewSource or suffix.
- [Runtime C compiler (cc)](references/c-compiler.md) — Open when compiling C source at runtime with bun:ffi cc() or disabling it with --no-ffi-cc.
- [Node-API .node addons and loaders](references/native-addons.md) — Open when loading .node native addons, using process.dlopen, checking libuv exports, or using the bundler napi/.node loader.
- [bun:jsc: serialization, heap/GC stats, JIT and profiling](references/jsc.md) — Open when using bun:jsc for serialize/deserialize, GC/heap stats, memory measurement, random seed, JIT debugging or sampling profiles.

## Related skills

- `bun-node-compatibility` (see-also) — Node compatibility status and migration checks for native addons and Node-API modules.
- `bun-code` (see-also) — Bun.gc, Bun.generateHeapSnapshot and runtime utilities complement bun:jsc.
- `bun-build` (see-also) — Bundler .node/napi loader handling and bundling native addons.
- `bun-compile` (see-also) — Compiled executables and --compile-exec-argv for --no-ffi-cc/--no-addons flags.
- `bun-run` (see-also) — CLI flags --no-addons/--no-ffi-cc and Worker execArgv.
