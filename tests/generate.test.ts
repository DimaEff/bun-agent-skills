import { describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { loadCatalog } from "../src/catalog.ts";
import { renderSkill } from "../src/render.ts";
import { SKILLS, SKILL_IDS } from "../src/skills.ts";

const ROOT = join(import.meta.dir, "..");

function runBun(args: string[]) {
  const proc = Bun.spawn([process.execPath, ...args], { cwd: ROOT, stdout: "pipe", stderr: "pipe" });
  return Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text(), proc.exited]).then(
    ([stdout, stderr, exitCode]) => ({ stdout, stderr, exitCode }),
  );
}

describe("catalog completeness", () => {
  test("all 26 skills have a catalog and src/catalog validates", async () => {
    const catalogs = await loadCatalog();
    expect(catalogs.length).toBe(SKILL_IDS.length);
    expect(catalogs.every((c, i) => c.skill === SKILL_IDS[i])).toBe(true);
    const allIds = catalogs.flatMap((c) => c.references.flatMap((r) => r.entries.map((e) => e.id)));
    expect(new Set(allIds).size).toBe(allIds.length);
    expect(allIds.length).toBeGreaterThan(500);
  });

  test("every skill has triggers in its description and at least one reference", async () => {
    for (const c of await loadCatalog()) {
      expect(c.description.toLowerCase()).toContain("use when");
      expect(c.references.length).toBeGreaterThan(0);
      expect(c.guidance.length).toBeGreaterThan(0);
      for (const ref of c.references) expect(ref.entries.length).toBeGreaterThan(0);
    }
  });

  test("related links use requires for real dependencies and every skill is reachable", async () => {
    const catalogs = await loadCatalog();
    const all = new Set(catalogs.map((c) => c.skill));
    let requires = 0;
    for (const c of catalogs) {
      for (const rel of c.related) {
        expect(all.has(rel.skill)).toBe(true);
        expect(rel.why.length).toBeGreaterThan(0);
        if (rel.kind === "requires") requires += 1;
      }
    }
    expect(requires).toBeGreaterThan(0);
  });
});

describe("generated files", () => {
  test("bun run generate --check passes", async () => {
    const res = await runBun(["src/generate.ts", "--check"]);
    expect(res.stderr).toBe("");
    expect(res.exitCode).toBe(0);
    expect(res.stdout).toContain("OK");
  });

  test("skills/<name>/{SKILL.md,references/*.md} matches renderSkill output", async () => {
    for (const catalog of await loadCatalog()) {
      for (const file of renderSkill(catalog).files) {
        const onDisk = await readFile(join(ROOT, "skills", file.path), "utf8");
        expect(onDisk).toBe(file.content);
      }
    }
  });

  test("SKILL.md frontmatter holds the exact skill name and JSON-quoted description", async () => {
    for (const meta of SKILLS) {
      const md = await readFile(join(ROOT, "skills", meta.id, "SKILL.md"), "utf8");
      expect(md.startsWith(`---\nname: ${meta.id}\ndescription: "`)).toBe(true);
      const descLine = md.split("\n")[2];
      const description = JSON.parse(descLine.slice("description: ".length));
      expect(description.length).toBeLessThanOrEqual(1024); // Claude Code skill description limit
    }
  });

  test("no generated file references a missing skill", async () => {
    for (const meta of SKILLS) {
      const md = await readFile(join(ROOT, "skills", meta.id, "SKILL.md"), "utf8");
      const relatedSection = md.split("## Related skills")[1] ?? "";
      for (const match of relatedSection.matchAll(/`([a-z0-9-]+)` \((?:requires|see-also)\)/g)) {
        expect(SKILL_IDS as string[]).toContain(match[1]);
      }
    }
  });

  test("README lists every skill and pack", async () => {
    const readme = await readFile(join(ROOT, "README.md"), "utf8");
    for (const meta of SKILLS) expect(readme).toContain(`\`${meta.id}\``);
    for (const pack of ["backend", "frontend", "fullstack", "all"]) expect(readme).toContain(`\`${pack}\``);
  });

  test("claude plugin manifests match package version and skill list", async () => {
    const pkg = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
    const plugin = JSON.parse(await readFile(join(ROOT, ".claude-plugin/plugin.json"), "utf8"));
    const market = JSON.parse(await readFile(join(ROOT, ".claude-plugin/marketplace.json"), "utf8"));
    expect(plugin.version).toBe(pkg.version);
    expect(plugin.skills).toEqual(SKILL_IDS.map((id) => `skills/${id}`));
    expect(market.plugins[0].version).toBe(pkg.version);
  });
});
