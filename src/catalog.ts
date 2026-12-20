import type { CatalogEntry, PackId, RelatedSkill, SkillCatalog, SkillId } from "./types.ts";
import { SKILL_IDS, SKILLS, PACKS, PACK_IDS } from "./skills.ts";

const CATALOG_DIR = `${import.meta.dir}/catalog`;

/** Load every catalog file present in src/catalog/<skill>.json. */
export async function loadCatalog(): Promise<SkillCatalog[]> {
  const result: SkillCatalog[] = [];
  for (const id of SKILL_IDS) {
    const file = Bun.file(`${CATALOG_DIR}/${id}.json`);
    if (await file.exists()) {
      result.push((await file.json()) as SkillCatalog);
    }
  }
  return result;
}

export async function loadSkillCatalog(id: SkillId): Promise<SkillCatalog | null> {
  const file = Bun.file(`${CATALOG_DIR}/${id}.json`);
  if (!(await file.exists())) return null;
  return (await file.json()) as SkillCatalog;
}

export function allEntries(skill: SkillCatalog): CatalogEntry[] {
  return skill.references.flatMap((r) => r.entries);
}

/**
 * Resolve a list of skill names / pack names into a de-duplicated SkillId list,
 * following `requires` links from the catalog. Unknown names are reported.
 */
export async function resolveSkills(
  names: string[],
  opts: { packs?: string[]; withDeps?: boolean } = {},
): Promise<{ skills: SkillId[]; unknown: string[] }> {
  const unknown: string[] = [];
  const picked = new Set<SkillId>();

  for (const name of names) {
    if ((SKILL_IDS as string[]).includes(name)) picked.add(name as SkillId);
    else unknown.push(name);
  }
  for (const pack of opts.packs ?? []) {
    if ((PACK_IDS as string[]).includes(pack)) {
      for (const id of PACKS[pack as PackId]) picked.add(id);
    } else {
      unknown.push(pack);
    }
  }

  if (opts.withDeps !== false) {
    const queue = [...picked];
    while (queue.length > 0) {
      const id = queue.pop()!;
      const skill = await loadSkillCatalog(id);
      if (!skill) continue;
      for (const rel of skill.related) {
        if (rel.kind === "requires" && !picked.has(rel.skill)) {
          picked.add(rel.skill);
          queue.push(rel.skill);
        }
      }
    }
  }

  const order = new Map(SKILL_IDS.map((id, i) => [id, i]));
  return { skills: [...picked].sort((a, b) => order.get(a)! - order.get(b)!), unknown };
}

export function skillMeta(id: SkillId) {
  return SKILLS.find((s) => s.id === id);
}

/** Collect all `related` entries of a catalog for dependency resolution without full validation. */
export function relatedOf(catalog: SkillCatalog): RelatedSkill[] {
  return catalog.related;
}
