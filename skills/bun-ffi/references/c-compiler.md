# Runtime C compiler (cc)

> Reference for `bun-ffi`. Open when compiling C source at runtime with bun:ffi cc() or disabling it with --no-ffi-cc.

| API | What | Replaces | Better | Worse | Since | Docs |
| --- | --- | --- | --- | --- | --- | --- |
| `cc({ source, symbols, library?, include?, flags?, define? }): Library<Fns>` _(experimental)_ | Compile C source at runtime with TinyCC and bind symbols; source is a path/BunFile/URL, not inline code. | `node-gyp`, `tinycc` | No build step or node-gyp; compile/call C in-process with TinyCC; link libraries, includes, -D; napi_env/napi_value pass JS values. | Experimental; no buffer_length; TinyCC C subset; cc cstring args can need ptr(Buffer); disabled by --no-ffi-cc or --no-addons. | 1.2.0 | [docs](https://bun.sh/docs/runtime/c-compiler#usage-cc-in-bun-ffi) |
| `bun --no-ffi-cc <file>` | Disable runtime C compilation: cc() throws ERR_FFI_CC_DISABLED; workers inherit it or set Worker execArgv. | — (new) | Hardens runtime against compiling C; workers inherit; can bake into compiled executables via --compile-exec-argv. | Only blocks cc(); does not block bun:ffi dlopen(), linkSymbols() or CFunction(); --no-addons also disables cc(). | 1.5.0 | [docs](https://bun.sh/docs/runtime/c-compiler#disabling-cc) |
