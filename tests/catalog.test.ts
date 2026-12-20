import { describe, expect, test } from "bun:test";
import { loadCatalog, loadSkillCatalog, resolveSkills, skillMeta } from "../src/catalog.ts";
import { PACKS, PACK_IDS, SKILL_IDS, SKILLS } from "../src/skills.ts";
import type { SkillId } from "../src/types.ts";

describe("resolveSkills", () => {
  test("resolves explicit names in canonical order and drops duplicates", async () => {
    const res = await resolveSkills(["bun-http", "bun-code", "bun-http"], { withDeps: false });
    expect(res.unknown).toEqual([]);
    expect(res.skills).toEqual(["bun-code", "bun-http"] as SkillId[]);
  });

  test("expands packs", async () => {
    const res = await resolveSkills([], { packs: ["backend"], withDeps: false });
    expect(res.unknown).toEqual([]);
    expect(new Set(res.skills)).toEqual(new Set(PACKS.backend));
  });

  test("reports unknown skills and packs", async () => {
    const res = await resolveSkills(["not-a-skill"], { packs: ["nope"], withDeps: false });
    expect(res.unknown.sort()).toEqual(["nope", "not-a-skill"]);
  });

  test("every pack only lists known skills, and `all` is complete", () => {
    for (const p of PACK_IDS) {
      for (const id of PACKS[p]) expect(SKILL_IDS).toContain(id);
    }
    expect(PACKS.all).toEqual(SKILL_IDS);
    expect(new Set(PACKS.fullstack)).toEqual(new Set([...PACKS.backend, ...PACKS.frontend, "bun-ssr"]));
  });

  test("auto-installs `requires` dependencies transitively, unless withDeps=false", async () => {
    const catalogs = await loadCatalog();
    const requiresEdges = catalogs.flatMap((c) => c.related.filter((r) => r.kind === "requires").map((r) => [c.skill, r.skill] as const));
    expect(requiresEdges.length).toBeGreaterThan(0);

    for (const [skill] of requiresEdges) {
      const withDeps = await resolveSkills([skill], { withDeps: true });
      const withoutDeps = await resolveSkills([skill], { withDeps: false });
      expect(withDeps.skills).toContain(skill);
      expect(withoutDeps.skills).toEqual([skill]);
      // closure property: every `requires` target of every resolved skill is resolved
      for (const id of withDeps.skills) {
        const cat = await loadSkillCatalog(id);
        for (const rel of cat?.related ?? []) {
          if (rel.kind === "requires") expect(withDeps.skills).toContain(rel.skill);
        }
      }
    }
  });

  test("resolving each pack with deps is closed under `requires`", async () => {
    for (const pack of ["backend", "frontend", "fullstack", "all"] as const) {
      const { skills } = await resolveSkills([], { packs: [pack], withDeps: true });
      for (const id of skills) {
        const cat = await loadSkillCatalog(id);
        for (const rel of cat?.related ?? []) {
          if (rel.kind === "requires") expect(skills).toContain(rel.skill);
        }
      }
    }
  });
});

describe("skill metadata", () => {
  test("skillMeta returns matching metadata", () => {
    for (const s of SKILLS) expect(skillMeta(s.id)).toEqual(s);
    expect(skillMeta("bun-code")?.title.length).toBeGreaterThan(0);
  });

  test("every skill has a unique title and valid category", () => {
    const titles = SKILLS.map((s) => s.title);
    expect(new Set(titles).size).toBe(titles.length);
    for (const s of SKILLS) expect(["core", "backend", "frontend", "build", "tooling", "test"]).toContain(s.category);
  });
});
