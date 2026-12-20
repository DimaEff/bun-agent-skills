import type { CatalogEntry, Evidence, RelatedSkill, SkillCatalog, SkillId } from "./types.ts";
import { SKILL_IDS, SKILLS } from "./skills.ts";

const KNOWN_SKILLS = new Set<string>(SKILL_IDS);
const SINCE_RE = /^(\d+\.\d+\.\d+|pre-1\.5)$/;
const STATUSES = new Set(["stable", "experimental", "deprecated"]);
const EVIDENCE_TYPES = new Set(["docs", "blog", "types", "runtime"]);

function nonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

function validateEvidence(ev: unknown, where: string, errors: string[]) {
  if (!ev || typeof ev !== "object") {
    errors.push(`${where}: evidence item must be an object`);
    return;
  }
  const e = ev as Evidence;
  if (!EVIDENCE_TYPES.has(e.type as string)) errors.push(`${where}: invalid evidence.type ${JSON.stringify(e.type)}`);
  if ((e.type === "docs" || e.type === "blog") && !nonEmptyString(e.url)) errors.push(`${where}: evidence ${e.type} needs url`);
  if (e.url !== undefined && !/^https?:\/\//.test(e.url)) errors.push(`${where}: evidence url must be http(s)`);
}

export function validateEntry(e: CatalogEntry, skill: SkillId, where: string, errors: string[], warnings: string[]) {
  const w = `${where} (${e?.id ?? "no id"})`;
  if (!nonEmptyString(e.id)) errors.push(`${w}: id is required`);
  else if (!e.id.startsWith(`${skill}:`)) errors.push(`${w}: id must start with "${skill}:"`);
  if (!nonEmptyString(e.api)) errors.push(`${w}: api is required`);
  if (!nonEmptyString(e.what)) errors.push(`${w}: what is required`);
  if (!Array.isArray(e.replaces)) errors.push(`${w}: replaces must be an array`);
  if (typeof e.better !== "string") errors.push(`${w}: better must be a string ("" if none)`);
  if (typeof e.worse !== "string") errors.push(`${w}: worse must be a string ("" if none)`);
  if (!nonEmptyString(e.since) || !SINCE_RE.test(e.since)) errors.push(`${w}: since must be semver or "pre-1.5", got ${JSON.stringify(e.since)}`);
  if (!nonEmptyString(e.docsUrl)) errors.push(`${w}: docsUrl is required`);
  else if (!/^https:\/\/(bun\.sh|github\.com|oven-sh\.github\.io)\//.test(e.docsUrl)) errors.push(`${w}: docsUrl should point at bun.sh/github docs, got ${e.docsUrl}`);
  if (!Array.isArray(e.tags)) errors.push(`${w}: tags must be an array`);
  if (!STATUSES.has(e.status)) errors.push(`${w}: status must be stable|experimental|deprecated, got ${JSON.stringify(e.status)}`);
  if (!Array.isArray(e.evidence) || e.evidence.length === 0) errors.push(`${w}: at least one evidence item is required`);
  else e.evidence.forEach((ev, i) => validateEvidence(ev, `${w} evidence[${i}]`, errors));

  if (e.what && e.what.length > 160) warnings.push(`${w}: what is ${e.what.length} chars (>160)`);
  if (e.better && e.better.length > 200) warnings.push(`${w}: better is ${e.better.length} chars (>200)`);
  if (e.worse && e.worse.length > 200) warnings.push(`${w}: worse is ${e.worse.length} chars (>200)`);
}

export function validateSkillCatalog(catalog: SkillCatalog, errors: string[], warnings: string[]) {
  const skill = catalog?.skill;
  if (!KNOWN_SKILLS.has(skill)) {
    errors.push(`unknown skill id ${JSON.stringify(skill)}`);
    return;
  }
  for (const key of ["title", "summary", "description"] as const) {
    if (!nonEmptyString((catalog as any)[key])) errors.push(`${skill}: ${key} is required`);
  }
  if (nonEmptyString(catalog.description) && !/use when/i.test(catalog.description)) {
    warnings.push(`${skill}: description has no "Use when" trigger clause`);
  }
  if (!Array.isArray(catalog.guidance) || catalog.guidance.length === 0) errors.push(`${skill}: guidance must be a non-empty array`);
  if (!Array.isArray(catalog.related)) {
    errors.push(`${skill}: related must be an array`);
  } else {
    for (const rel of catalog.related as RelatedSkill[]) {
      if (!KNOWN_SKILLS.has(rel?.skill)) errors.push(`${skill}: related.skill ${JSON.stringify(rel?.skill)} is unknown`);
      if (rel?.skill === skill) errors.push(`${skill}: related cannot point to itself`);
      if (rel?.kind !== "requires" && rel?.kind !== "see-also") errors.push(`${skill}: related.kind must be requires|see-also`);
      if (!nonEmptyString(rel?.why)) errors.push(`${skill}: related.why is required`);
    }
  }
  if (!Array.isArray(catalog.references) || catalog.references.length === 0) {
    errors.push(`${skill}: references must be a non-empty array`);
  } else {
    const slugs = new Set<string>();
    const ids = new Set<string>();
    for (const ref of catalog.references) {
      if (!/^[a-z0-9][a-z0-9-]*$/.test(ref.slug ?? "")) errors.push(`${skill}: invalid reference slug ${JSON.stringify(ref.slug)}`);
      if (slugs.has(ref.slug)) errors.push(`${skill}: duplicate reference slug ${ref.slug}`);
      slugs.add(ref.slug);
      if (!nonEmptyString(ref.title)) errors.push(`${skill}/${ref.slug}: reference title is required`);
      if (!nonEmptyString(ref.when)) errors.push(`${skill}/${ref.slug}: reference "when" is required`);
      if (!Array.isArray(ref.entries) || ref.entries.length === 0) errors.push(`${skill}/${ref.slug}: reference has no entries`);
      for (const e of ref.entries ?? []) {
        if (ids.has(e.id)) errors.push(`${skill}: duplicate entry id ${e.id}`);
        ids.add(e.id);
        validateEntry(e, skill, `${skill}/${ref.slug}`, errors, warnings);
      }
    }
  }
}

export function validateCatalogAll(catalogs: SkillCatalog[]): { errors: string[]; warnings: string[]; missing: SkillId[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  const seen = new Set<string>();
  const globalIds = new Set<string>();
  for (const c of catalogs) {
    if (seen.has(c.skill)) errors.push(`duplicate catalog for skill ${c.skill}`);
    seen.add(c.skill);
    validateSkillCatalog(c, errors, warnings);
    for (const ref of c.references ?? []) {
      for (const e of ref.entries ?? []) {
        if (globalIds.has(e.id)) errors.push(`duplicate global entry id ${e.id}`);
        globalIds.add(e.id);
      }
    }
  }
  const missing = SKILLS.map((s) => s.id).filter((id) => !seen.has(id));
  if (missing.length > 0) errors.push(`missing catalogs for: ${missing.join(", ")}`);
  return { errors, warnings, missing };
}
