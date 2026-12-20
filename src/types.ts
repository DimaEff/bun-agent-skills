/**
 * Core data model for the bun-agent-skills catalog.
 *
 * The catalog is the single source of truth: every fact lives in exactly one
 * skill, and `src/generate.ts` renders each skill's SKILL.md + references/*.md
 * from it. Everything here is plain data so the CLI can ship it without any
 * build step.
 */

export type SkillId =
  | "bun-code"
  | "bun-file-io"
  | "bun-shell"
  | "bun-net"
  | "bun-crypto"
  | "bun-workers"
  | "bun-ffi"
  | "bun-web-apis"
  | "bun-http"
  | "bun-sqlite"
  | "bun-sql"
  | "bun-redis"
  | "bun-s3"
  | "bun-backend"
  | "bun-frontend"
  | "bun-ssr"
  | "bun-build"
  | "bun-compile"
  | "bun-tools"
  | "bun-config"
  | "bun-package-manager"
  | "bun-run"
  | "bun-test"
  | "bun-frontend-test"
  | "bun-backend-test"
  | "bun-node-compatibility";

export type PackId = "backend" | "frontend" | "fullstack" | "all";

export type RelatedKind = "requires" | "see-also";

export interface RelatedSkill {
  skill: SkillId;
  kind: RelatedKind;
  /** One-line reason why the skills relate. */
  why: string;
}

export type EntryStatus = "stable" | "experimental" | "deprecated";

export type EvidenceType = "docs" | "blog" | "types" | "runtime";

export interface Evidence {
  type: EvidenceType;
  /** URL for docs/blog evidence. */
  url?: string;
  /** Short note, e.g. runtime probe command/result. */
  note?: string;
}

export interface CatalogEntry {
  /** Globally unique id: "<skill>:<short-name>", e.g. "bun-code:Bun.sleep". */
  id: string;
  /** Signature or name as written in code: "Bun.sleep(ms: number | Date): Promise<void>". */
  api: string;
  /** One-line description of what it is. */
  what: string;
  /**
   * What it replaces: node: APIs, npm packages, or specific driver/library
   * calls. Empty array means "nothing — new capability in Bun".
   */
  replaces: string[];
  /** Concise advantages over the alternative (<= ~140 chars, "" if none/neutral). */
  better: string;
  /** Concise drawbacks/caveats vs the alternative (<= ~140 chars, "" if none). */
  worse: string;
  /** Minimal Bun version: semver string like "1.5.0", or "pre-1.5" when older/unknown. */
  since: string;
  /** Documentation URL pointing at a specific section (anchor when possible). */
  docsUrl: string;
  tags: string[];
  status: EntryStatus;
  evidence: Evidence[];
}

export interface ReferenceDef {
  /** File slug: references/<slug>.md */
  slug: string;
  title: string;
  /** When an agent should open this reference. */
  when: string;
  entries: CatalogEntry[];
}

/** Shape of `.research/raw/<skill>.json` and `src/catalog/<skill>.ts`. */
export interface SkillCatalog {
  skill: SkillId;
  title: string;
  /** One-sentence summary of the skill. */
  summary: string;
  /**
   * SKILL.md frontmatter description: what it covers + explicit "Use when ..."
   * triggers (concise, keyword-rich).
   */
  description: string;
  /** Short actionable rules shown in SKILL.md body (3-8 bullets). */
  guidance: string[];
  related: RelatedSkill[];
  references: ReferenceDef[];
}

/** Skill metadata used by the CLI (no entries; safe to import eagerly). */
export interface SkillMeta {
  id: SkillId;
  title: string;
  category: "core" | "backend" | "frontend" | "build" | "tooling" | "test";
  packs: PackId[];
}
