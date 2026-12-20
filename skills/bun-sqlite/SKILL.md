---
name: bun-sqlite
description: "Synchronous SQLite3 access via bun:sqlite: new Database() with readonly/create/readwrite/strict/safeIntegers options, db.query()/db.prepare(), Statement .get/.all/.run/.values/.raw/.iterate/.as/.finalize, positional and named bindings, transactions and savepoints, WAL pragmas, user-defined functions and aggregates, update hooks, serialize/deserialize, close/using, SQLiteError and SQLite constants. Use when a task mentions bun:sqlite, better-sqlite3, SQLite, :memory:, WAL, prepared statements, db.query, SQLITE_CONSTRAINT, or embedded/edge persistence in Bun."
---

# bun:sqlite synchronous SQLite driver

Bun's built-in synchronous SQLite3 driver: Database, cached Statements, transactions, UDFs, update hooks, serialization and typed errors.

## Rules

- Prefer `db.query(sql)` for repeated parameterized SQL (cached Statement) and `db.prepare(sql)` for one-off or re-entrant SQL; never re-run a `db.query()` statement inside its own `.iterate()` loop.
- Keep transactions synchronous: `db.transaction(fn)` must not be `async` — code after an `await` runs outside the transaction.
- Bind values with positional args (`?`) or a named object (`$name`/`:name`/`@name`, prefix optional); never interpolate user input into SQL text.
- Enable WAL mode with `db.run("PRAGMA journal_mode = WAL;")` for concurrent readers; clean macOS sidecar files with `fileControl(constants.SQLITE_FCNTL_PERSIST_WAL, 0)`.
- Use `:memory:` databases in tests, and `using db = new Database(...)` or `db.close(true)` in teardown.
- New in 1.4.4: `db.function()`/`db.aggregate()` and `onInsert`/`onUpdate`/`onDelete` hooks run JS inside SQLite; they cannot query the same Database while executing.
- Set `{ safeIntegers: true }` (or `stmt.safeIntegers(true)`) when 64-bit integers may exceed 2^53 — values become `bigint`.
- Catch `SQLiteError` and branch on `err.code` (e.g. `SQLITE_CONSTRAINT_UNIQUE`), `err.errno` or `err.byteOffset`.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [Database, lifecycle, pragmas & transactions](references/database.md) — When opening or closing a SQLite database, choosing access options, running SQL, configuring WAL/pragmas, managing transactions, serializing, or loading extensions.
- [Statements, parameters, results & integers](references/statements.md) — When executing prepared statements (get/all/run/values/raw/iterate/as/finalize), binding positional or named parameters, inspecting statement metadata, or dealing with bigint/safeIntegers.
- [UDFs, aggregates, update hooks, errors & constants](references/advanced.md) — When defining JS-backed SQL functions or aggregates, listening for row changes via update hooks, handling SQLiteError codes, or importing SQLite constants.

## Related skills

- `bun-sql` (see-also) — Bun.SQL offers a Promise-based SQLite adapter plus Postgres/MySQL/MariaDB through one tagged-template API.
- `bun-backend-test` (see-also) — Per-test :memory: databases and cleanup patterns for backend tests.
- `bun-node-compatibility` (see-also) — node:sqlite DatabaseSync and better-sqlite3 compatibility notes.
