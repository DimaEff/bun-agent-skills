import type { PackId, SkillId, SkillMeta } from "./types.ts";

/**
 * Metadata for the 26 skills shipped by bun-agent-skills.
 * Entry content lives in src/catalog/<skill>.json (see src/types.ts).
 */
export const SKILLS: SkillMeta[] = [
  { id: "bun-code", title: "Bun runtime essentials & utilities", category: "core", packs: ["backend", "frontend", "fullstack"] },
  { id: "bun-file-io", title: "Files, streams, Glob, Archive & Image", category: "core", packs: ["backend", "frontend", "fullstack"] },
  { id: "bun-shell", title: "Bun Shell ($) & subprocesses", category: "core", packs: ["backend", "fullstack"] },
  { id: "bun-net", title: "Networking: fetch, sockets, compression", category: "core", packs: ["backend", "fullstack"] },
  { id: "bun-crypto", title: "Passwords, hashing & secrets", category: "core", packs: ["backend", "fullstack"] },
  { id: "bun-workers", title: "Workers, threads & isolation", category: "core", packs: ["backend", "fullstack"] },
  { id: "bun-ffi", title: "FFI, JSC bindings & native interop", category: "core", packs: [] },
  { id: "bun-web-apis", title: "Web-standard APIs in Bun", category: "core", packs: ["backend", "frontend", "fullstack"] },
  { id: "bun-http", title: "Bun.serve: HTTP, routes & WebSockets", category: "backend", packs: ["backend", "fullstack"] },
  { id: "bun-sqlite", title: "bun:sqlite", category: "backend", packs: ["backend", "fullstack"] },
  { id: "bun-sql", title: "Bun.SQL multi-database client", category: "backend", packs: ["backend", "fullstack"] },
  { id: "bun-redis", title: "Bun.redis client", category: "backend", packs: ["backend", "fullstack"] },
  { id: "bun-s3", title: "Bun.s3 object storage", category: "backend", packs: ["backend", "fullstack"] },
  { id: "bun-backend", title: "Backend composition: shutdown, scaling, cron", category: "backend", packs: ["backend", "fullstack"] },
  { id: "bun-frontend", title: "Frontend dev & build with Bun", category: "frontend", packs: ["frontend", "fullstack"] },
  { id: "bun-ssr", title: "Fullstack SSR with HTML imports", category: "frontend", packs: ["fullstack"] },
  { id: "bun-build", title: "bun build: bundler CLI & API", category: "build", packs: ["frontend", "fullstack"] },
  { id: "bun-compile", title: "bun compile: standalone executables", category: "build", packs: [] },
  { id: "bun-tools", title: "bun check, lint, fmt, repl, create, upgrade", category: "tooling", packs: [] },
  { id: "bun-config", title: "bunfig.toml & environment", category: "tooling", packs: ["backend", "frontend", "fullstack"] },
  { id: "bun-package-manager", title: "bun install/add/remove/update/link/patch/pm/publish", category: "tooling", packs: [] },
  { id: "bun-run", title: "bun run: scripts & execution flags", category: "tooling", packs: [] },
  { id: "bun-test", title: "bun test: runner, matchers, mocks, coverage", category: "test", packs: ["backend", "frontend", "fullstack"] },
  { id: "bun-frontend-test", title: "Testing frontend code (jsdom, happy-dom)", category: "test", packs: ["frontend", "fullstack"] },
  { id: "bun-backend-test", title: "Testing backend code (servers, DB, mocks)", category: "test", packs: ["backend", "fullstack"] },
  { id: "bun-node-compatibility", title: "Node.js compatibility & how to check it", category: "core", packs: ["backend", "frontend", "fullstack"] },
];

export const SKILL_IDS: SkillId[] = SKILLS.map((s) => s.id);

export const PACK_IDS: PackId[] = ["backend", "frontend", "fullstack", "all"];

const union = (...lists: SkillId[][]): SkillId[] => [...new Set(lists.flat())];

const BACKEND: SkillId[] = [
  "bun-code",
  "bun-config",
  "bun-http",
  "bun-sqlite",
  "bun-sql",
  "bun-redis",
  "bun-s3",
  "bun-backend",
  "bun-test",
  "bun-backend-test",
];

const FRONTEND: SkillId[] = [
  "bun-code",
  "bun-config",
  "bun-frontend",
  "bun-build",
  "bun-test",
  "bun-frontend-test",
];

export const PACKS: Record<PackId, SkillId[]> = {
  backend: BACKEND,
  frontend: FRONTEND,
  fullstack: union(BACKEND, FRONTEND, ["bun-ssr"]),
  all: SKILL_IDS,
};

/** Skills that are only installed by explicit name or by `--pack all`. */
export const UNPACKED: SkillId[] = SKILL_IDS.filter((id) => SKILLS.find((s) => s.id === id)!.packs.length === 0);
