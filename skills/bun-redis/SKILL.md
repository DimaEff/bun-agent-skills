---
name: bun-redis
description: "Bun's built-in Redis/Valkey client: Bun.redis, new RedisClient(url, options), supported URL schemes, TLS and checkServerIdentity, reconnect and error codes, string/hash/list/set/sorted-set/stream/geo/bitmap commands, raw send(), 1.5 { buffer: true } binary reads, increx(), getBuffer deprecation, duplicate(), auto-pipelining, and experimental pub/sub. Use when using Bun.redis or RedisClient, connecting to Redis or Valkey over redis:// or rediss://, replacing ioredis or redis, caching, rate limiting, session storage, queues, pub/sub, reading binary values, or debugging ERR_REDIS_* errors."
---

# Redis & Valkey client

Bun's native promise-based Redis/Valkey client (Bun.redis, RedisClient) with RESP3 replies, TLS, auto-pipelining, reconnect, binary reads and experimental pub/sub.

## Rules

- Use `import { redis } from "bun"` or `new RedisClient(url, options)`; defaults read `REDIS_URL`, then `VALKEY_URL`, then localhost:6379 (empty values ignored).
- Server must be Redis/Valkey 7.2+; Redis Sentinel and Cluster are unsupported — check https://bun.sh/docs/runtime/redis#limitations-and-future-plans before designing around them.
- Pass `{ buffer: true }` as the last argument (Bun 1.5) for binary values instead of deprecated `getBuffer()`; `dump()` returns raw bytes as a Buffer, or null if the key is missing.
- Subscribe on a dedicated connection from `await client.duplicate()`; a subscribed client may only call subscribe/unsubscribe/psubscribe/punsubscribe/pubsub/ping.
- Await commands together with `Promise.all` to use automatic pipelining; `MULTI`/`EXEC`/`WATCH` only work through raw `send()` and there is no `pipeline()` method.
- Tune `connectionTimeout` (10000 ms default), `maxRetries` (20 default) and `enableOfflineQueue`; lower `maxRetries` so queued commands do not wait up to ~4 minutes for a dead server.
- Catch typed codes (`ERR_REDIS_SERVER_ERROR`, `ERR_REDIS_AUTHENTICATION_FAILED`, `ERR_REDIS_CONNECTION_TIMEOUT`, etc.); in 1.5 connection errors report the real cause and `error.cause` is the last attempt.

## References

Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.

- [Connection, options, TLS, reconnect & errors](references/connection.md) — When creating Bun.redis or RedisClient, configuring timeouts/retries/TLS, understanding reconnect behavior, supported URL formats, error codes, or connection events.
- [Commands, raw send(), binary reads & increx()](references/commands.md) — When running Redis commands from Bun: string/key/hash/list/set/sorted-set/stream/geo/bitmap/scripting commands, raw send(), { buffer: true } binary replies, increx(), deprecated getBuffer(), or type conversion rules.
- [Pub/Sub (experimental)](references/pubsub.md) — When publishing messages, subscribing to channels, removing listeners, using pattern subscriptions, or inspecting pub/sub state with RedisClient; note pub/sub is experimental and needs a dedicated connection.

## Related skills

- `bun-config` (see-also) — Sourcing `REDIS_URL`/`VALKEY_URL` from `.env` and bunfig environment variables.
- `bun-backend` (see-also) — Caching, rate limiting, session storage and pub/sub patterns in backend services.
- `bun-backend-test` (see-also) — Testing code that uses Bun.redis against a real or fake Redis/Valkey server.
- `bun-s3` (see-also) — Sibling native client: Bun.s3 has the same built-in, options-driven, env-backed design.
