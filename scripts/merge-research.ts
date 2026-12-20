#!/usr/bin/env bun
/**
 * Merge research output into the source-of-truth catalogs.
 *
 *   .research/raw/<skill>.json       — researcher claims (+ top-level "notes")
 *   .research/verified/<skill>.json  — independent verifier verdicts
 *   scripts/catalog-patches.json     — optional manual dedupe/meta fixes
 *        ↓
 *   src/catalog/<skill>.json         — final catalogs rendered by src/generate.ts
 *
 * Rules:
 *   - verdict "confirmed" → keep raw entry
 *   - verdict "fixed"     → apply `corrected` fields over the raw entry
 *   - verdict "rejected"  → drop entry
 *   - entries with no verdict are kept but reported as unverified
 *   - top-level "notes" are stripped; empty references are dropped
 *   - patches: dropEntries, dropReferences, appendRelated, removeRelated, meta
 *
 * Usage: bun run scripts/merge-research.ts [skill ...] [--check] [--verbose]
 */
import type { CatalogEntry, ReferenceDef, RelatedSkill, SkillCatalog, SkillId } from "../src/types.ts";
import { SKILL_IDS } from "../src/skills.ts";

const ROOT = `${import.meta.dir}/..`;
const RAW_DIR = `${ROOT}/.research/raw`;
const VERIFIED_DIR = `${ROOT}/.research/verified`;
const OUT_DIR = `${ROOT}/src/catalog`;
const PATCHES_FILE = `${ROOT}/scripts/catalog-patches.json`;

type Verdict = "confirmed" | "fixed" | "rejected";

interface VerifiedEntry {
  id: string;
  verdict: Verdict;
  notes?: string;
  corrected?: Partial<CatalogEntry> | null;
}

interface VerifiedFile {
  skill: string;
  checkedAt?: string;
  summary?: { total?: number; confirmed?: number; fixed?: number; rejected?: number };
  entries: VerifiedEntry[];
  metaIssues?: string[];
}

interface SkillPatch {
  dropEntries?: string[];
  dropReferences?: string[];
  /** Partial field overrides applied to verified entries, keyed by entry id. */
  overrideEntries?: Record<string, Partial<CatalogEntry>>;
  /** Rewrite entry-id prefixes (from → to), e.g. to fix raw ids that break the `<skill>:` convention. */
  idPrefixes?: Record<string, string>;
  /** Move entries to another reference, keyed by entry id → target reference slug. */
  moveEntries?: Record<string, string>;
  /** Rename reference titles / `when` text, keyed by reference slug. */
  patchReferences?: Record<string, { title?: string; when?: string }>;
  appendRelated?: SkillCatalog["related"];
  removeRelated?: string[];
  /** Change kind / why of an existing related link, keyed by skill id. */
  patchRelated?: Record<string, Partial<Omit<RelatedSkill, "skill">>>;
  meta?: Partial<Omit<SkillCatalog, "skill" | "references">>;
}

type Patches = Record<string, SkillPatch>;
type RawCatalog = SkillCatalog & { notes?: string[] };

interface MergeResult {
  content: string | null;
  changed: boolean;
  messages: string[];
  ok: boolean; // every entry verified and raw+verified present
}

function normalizeEntry(raw: CatalogEntry, extra?: Partial<CatalogEntry>): CatalogEntry {
  const e = { ...raw, ...(extra ?? {}) };
  return {
    id: e.id,
    api: e.api,
    what: e.what,
    replaces: e.replaces,
    better: e.better,
    worse: e.worse,
    since: e.since,
    docsUrl: e.docsUrl,
    tags: e.tags,
    status: e.status,
    evidence: e.evidence,
  };
}

async function mergeSkill(skill: SkillId, patch: SkillPatch | undefined, verbose: boolean): Promise<MergeResult> {
  const messages: string[] = [];
  const rawFile = Bun.file(`${RAW_DIR}/${skill}.json`);
  if (!(await rawFile.exists())) {
    return { content: null, changed: false, messages: [`${skill}: no raw file — skipped`], ok: false };
  }
  const raw = (await rawFile.json()) as RawCatalog;
  let ok = true;

  const verifiedFile = Bun.file(`${VERIFIED_DIR}/${skill}.json`);
  let verdicts = new Map<string, VerifiedEntry>();
  const metaIssues: string[] = [];
  if (await verifiedFile.exists()) {
    const verified = (await verifiedFile.json()) as VerifiedFile;
    verdicts = new Map(verified.entries.map((v) => [v.id, v]));
    metaIssues.push(...(verified.metaIssues ?? []));
  } else {
    ok = false;
    messages.push(`${skill}: no verified file — all entries kept as unverified`);
  }

  const drop = new Set(patch?.dropEntries ?? []);
  const dropRefs = new Set(patch?.dropReferences ?? []);
  const override = patch?.overrideEntries ?? {};
  const idPrefixes = Object.entries(patch?.idPrefixes ?? {});
  const mapId = (id: string): string => {
    for (const [from, to] of idPrefixes) if (id.startsWith(from)) return to + id.slice(from.length);
    return id;
  };
  const coveredOverrideIds = new Set<string>();
  const seenIds = new Set<string>();
  const rawIds = new Set<string>();
  for (const ref of raw.references ?? []) for (const e of ref.entries ?? []) rawIds.add(e.id);
  const counts = { confirmed: 0, fixed: 0, rejected: 0, unverified: 0, patchedOut: 0 };

  const references: ReferenceDef[] = [];
  for (const ref of raw.references ?? []) {
    if (dropRefs.has(ref.slug)) {
      counts.patchedOut += ref.entries.length;
      messages.push(`${skill}: dropped reference "${ref.slug}" by patch`);
      continue;
    }
    const entries: CatalogEntry[] = [];
    for (const rawEntry of ref.entries ?? []) {
      const v = verdicts.get(rawEntry.id);
      if (drop.has(rawEntry.id)) {
        counts.patchedOut += 1;
        continue;
      }
      if (!v) {
        ok = false;
        counts.unverified += 1;
        messages.push(`${skill}: UNVERIFIED ${rawEntry.id}`);
        if (!seenIds.has(rawEntry.id)) entries.push(normalizeEntry(rawEntry));
        seenIds.add(rawEntry.id);
        continue;
      }
      if (v.verdict === "rejected") {
        counts.rejected += 1;
        messages.push(`${skill}: rejected ${rawEntry.id} — ${v.notes ?? ""}`);
        continue;
      }
      if (v.verdict === "fixed") {
        counts.fixed += 1;
        const corrected = v.corrected ?? undefined;
        if (!corrected) messages.push(`${skill}: WARN fixed verdict without corrected object for ${rawEntry.id} — kept raw`);
        else if (verbose) messages.push(`${skill}: fixed ${rawEntry.id} — ${v.notes ?? ""}`);
        if (override[rawEntry.id]) coveredOverrideIds.add(rawEntry.id);
        const merged = normalizeEntry(rawEntry, { ...corrected, ...(override[rawEntry.id] ?? {}) });
        merged.id = mapId(merged.id);
        if (seenIds.has(merged.id)) {
          messages.push(`${skill}: WARN duplicate id after fix ${merged.id} — dropped`);
          continue;
        }
        seenIds.add(merged.id);
        entries.push(merged);
        continue;
      }
      if (v.verdict === "confirmed") counts.confirmed += 1;
      else messages.push(`${skill}: WARN unknown verdict ${JSON.stringify(v.verdict)} for ${rawEntry.id} — kept raw`);
      if (seenIds.has(rawEntry.id)) {
        messages.push(`${skill}: WARN duplicate raw id ${rawEntry.id} — dropped`);
        continue;
      }
      if (override[rawEntry.id]) coveredOverrideIds.add(rawEntry.id);
      const confirmed = normalizeEntry(rawEntry, override[rawEntry.id]);
      confirmed.id = mapId(confirmed.id);
      if (seenIds.has(confirmed.id)) {
        messages.push(`${skill}: WARN duplicate mapped id ${confirmed.id} — dropped`);
        continue;
      }
      seenIds.add(confirmed.id);
      entries.push(confirmed);
    }
    if (entries.length === 0) {
      messages.push(`${skill}: dropped empty reference "${ref.slug}"`);
      continue;
    }
    references.push({ slug: ref.slug, title: ref.title, when: ref.when, entries });
  }

  for (const id of Object.keys(override)) {
    if (!coveredOverrideIds.has(id)) messages.push(`${skill}: WARN overrideEntries id not applied: ${id}`);
  }

  for (const [id, targetSlug] of Object.entries(patch?.moveEntries ?? {})) {
    let found = false;
    for (const ref of references) {
      const idx = ref.entries.findIndex((e) => e.id === id);
      if (idx < 0) continue;
      const target = references.find((r) => r.slug === targetSlug);
      if (!target) {
        messages.push(`${skill}: WARN moveEntries target reference not found: ${targetSlug} (for ${id})`);
        break;
      }
      if (ref.slug === targetSlug) {
        found = true;
        break;
      }
      const [entry] = ref.entries.splice(idx, 1);
      target.entries.push(entry);
      found = true;
      break;
    }
    if (!found) messages.push(`${skill}: WARN moveEntries source entry not found: ${id}`);
  }
  for (let i = references.length - 1; i >= 0; i--) {
    if (references[i].entries.length === 0) {
      messages.push(`${skill}: dropped reference "${references[i].slug}" left empty after moves`);
      references.splice(i, 1);
    }
  }
  for (const [slug, fields] of Object.entries(patch?.patchReferences ?? {})) {
    const ref = references.find((r) => r.slug === slug);
    if (!ref) {
      messages.push(`${skill}: WARN patchReferences slug not found: ${slug}`);
      continue;
    }
    if (fields.title !== undefined) ref.title = fields.title;
    if (fields.when !== undefined) ref.when = fields.when;
  }

  for (const id of verdicts.keys()) {
    if (!rawIds.has(id)) messages.push(`${skill}: note — verdict for entry not present in raw output: ${id}`);
  }

  let related = raw.related ?? [];
  if (patch?.removeRelated?.length) {
    const rm = new Set(patch.removeRelated);
    related = related.filter((r) => !rm.has(r.skill));
  }
  for (const [skillId, fields] of Object.entries(patch?.patchRelated ?? {})) {
    const rel = related.find((r) => r.skill === skillId);
    if (!rel) {
      messages.push(`${skill}: WARN patchRelated skill not in related: ${skillId}`);
      continue;
    }
    if (fields.kind !== undefined) rel.kind = fields.kind;
    if (fields.why !== undefined) rel.why = fields.why;
  }
  for (const rel of patch?.appendRelated ?? []) {
    related = related.filter((r) => !(r.skill === rel.skill && r.kind === rel.kind));
    related.push(rel);
  }

  const base: SkillCatalog = {
    skill: raw.skill,
    title: raw.title,
    summary: raw.summary,
    description: raw.description,
    guidance: raw.guidance,
    related,
    references,
  };
  const catalog: SkillCatalog = { ...base, ...(patch?.meta ?? {}) };

  if (base.skill !== skill) messages.push(`${skill}: WARN raw.skill is ${JSON.stringify(base.skill)}`);

  const total = references.reduce((n, r) => n + r.entries.length, 0);
  messages.unshift(
    `${skill}: ${total} entries (${references.length} refs) — confirmed ${counts.confirmed}, fixed ${counts.fixed}, rejected ${counts.rejected}` +
      (counts.unverified ? `, UNVERIFIED ${counts.unverified}` : "") +
      (counts.patchedOut ? `, patched out ${counts.patchedOut}` : ""),
  );
  if (metaIssues.length > 0) {
    messages.push(`${skill}: metaIssues (${metaIssues.length}):`);
    for (const m of metaIssues) messages.push(`  - ${m}`);
  }

  const content = JSON.stringify(catalog, null, 2) + "\n";
  const outFile = Bun.file(`${OUT_DIR}/${skill}.json`);
  const current = (await outFile.exists()) ? await outFile.text() : null;
  return { content, changed: current !== content, messages, ok };
}

async function main() {
  const args = Bun.argv.slice(2);
  const check = args.includes("--check");
  const verbose = args.includes("--verbose");
  const only = args.filter((a) => !a.startsWith("--")) as SkillId[];

  const patches: Patches = (await Bun.file(PATCHES_FILE).exists()) ? ((await Bun.file(PATCHES_FILE).json()) as Patches) : {};
  const skills = only.length > 0 ? only : SKILL_IDS;
  let changedCount = 0;
  let ok = true;

  for (const skill of skills) {
    const res = await mergeSkill(skill, patches[skill], verbose);
    for (const m of res.messages) console.log(m);
    if (!res.ok) ok = false;
    if (res.content !== null && res.changed) {
      changedCount += 1;
      if (check) console.error(`merge-research --check: src/catalog/${skill}.json is out of date`);
      else await Bun.write(`${OUT_DIR}/${skill}.json`, res.content);
    }
  }

  if (check) {
    if (changedCount > 0 || !ok) process.exit(1);
    console.log("merge-research --check: OK");
  } else {
    console.log(`wrote ${changedCount} catalog file(s)`);
  }
}

if (import.meta.main) await main();
