---
name: bun-sql
description: "Unified SQL client via Bun.SQL / bun:sql: new SQL(url|options), default sql tag from env (DATABASE_URL), postgres:// / mysql:// / mariadb:// / sqlite:// adapters, tagged-template queries, sql()/sql.unsafe()/sql.file()/sql.array()/sql.json() helpers, prepared statements, pooling and timeouts, TLS/auth (checkServerIdentity, channelBinding), transactions/savepoints/distributed transactions, reserved connections, query cancellation, COPY readable()/writable() web streams, LISTEN/NOTIFY, column-name transforms, error classes. Use when a task mentions Bun.SQL, sql``, pg / postgres.js / mysql2 replacement, COPY, LISTEN/NOTIFY, sql.begin, sql.reserve, DATABASE_URL or query cancellation."
---

# Bun.SQL multi-database client

Bun's built-in PostgreSQL, MySQL, MariaDB and SQLite client: tagged-template queries, pooling, transactions, COPY streams, LISTEN/NOTIFY, cancellation and transforms.

## Rules

- Prefer `sql` tagged templates; use `sql.unsafe()`/`sql.file()` only for trusted SQL text, and pass identifiers through `sql("name")` — never concatenate user input into SQL.
- Queries are lazy and start on `await`/`then`/`.execute()`; call `query.execute()` explicitly when you need to `cancel()` or manage timing, and create/await the query in one place.
- Wrap multi-write operations in `sql.begin(async tx => ...)` and run every query on `tx`; never use `tx` after its callback returns — leaked queries reject with `ERR_*_INVALID_TRANSACTION_STATE`.
- Create one client per process (module scope) and close it with `sql.close()` (or `close({ timeout })`) at shutdown; under `bun --hot`, new clients with identical settings reuse pooled connections.
- PostgreSQL-only: COPY `readable()`/`writable()`, LISTEN/NOTIFY, `sql.array()`; `reserve()` and distributed transactions work on PostgreSQL and MySQL/MariaDB; all reject on SQLite. For sync SQLite use bun:sqlite.
- Pass JS arrays to PostgreSQL array columns directly (1.4.4) or use `sql.array(values, type)` for explicit types; use `sql.json(value)` for JSON numbers/null/booleans and SQLite JSON.
- Set `bigint: true` when BIGINT/int8 values exceed JS safe integers; on SQLite pass Dates as ISO strings; inspect `error.code`/`errno` on `SQL.PostgresError`/`SQL.SQLiteError`/`SQL.MySQLError`.
- Use `transform: SQL.camel` (or custom `{ column: { from, to } }`) to map snake_case columns to camelCase; `from` maps DB->JS names and `to` maps JS->DB names.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [Client, adapters, options, TLS & pooling](references/client.md) — When creating a SQL client, choosing an adapter or URL scheme, configuring connection/TLS/pool options, using env vars or --sql-preconnect, hot reload, closing pools, prepared statements, or handling SQL error classes.
- [Queries, helpers, results & transforms](references/queries.md) — When writing tagged-template queries, using sql()/unsafe()/file()/array()/json() helpers, controlling query execution or cancellation, reading values/raw/result metadata, transforming column names, or handling parameters, bigint and dates.
- [Transactions, savepoints, distributed transactions & reserved connections](references/transactions.md) — When wrapping work in sql.begin/transaction, using tx.savepoint, two-phase distributed transactions, or reserving a dedicated pooled connection with sql.reserve.
- [COPY web streams, LISTEN/NOTIFY](references/streams.md) — When bulk-loading or exporting PostgreSQL data with COPY readable()/writable() web streams, or using PostgreSQL LISTEN/NOTIFY via sql.listen and sql.notify.

## Related skills

- `bun-sqlite` (see-also) — Synchronous better-sqlite3-style SQLite driver for embedded databases and raw statement control.
- `bun-backend` (see-also) — Using Bun.SQL per-process clients, pooling and transactions inside Bun.serve handlers.
- `bun-config` (requires) — DATABASE_URL and PG*/MYSQL_* variables are loaded from .env by Bun's env handling.
- `bun-redis` (see-also) — Sibling built-in client for Redis caching and pub/sub.
