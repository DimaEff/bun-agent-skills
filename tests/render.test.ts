import { describe, expect, test } from "bun:test";
import type { CatalogEntry, SkillCatalog } from "../src/types.ts";
import { formatSince, renderEntryRow, renderMarketplaceJson, renderPluginJson, renderSkill, renderSkillMd } from "../src/render.ts";
import { SKILLS } from "../src/skills.ts";

const entry: CatalogEntry = {
  id: "bun-code:Bun.sleep",
  api: "Bun.sleep(ms)",
  what: "Sleep | pause a script",
  replaces: ["setTimeout"],
  better: "Promise-based",
  worse: "",
  since: "pre-1.5",
  docsUrl: "https://bun.sh/docs/runtime/utils",
  tags: ["runtime"],
  status: "stable",
  evidence: [{ type: "docs", url: "https://bun.sh/docs/runtime/utils" }],
};

const sample: SkillCatalog = {
  skill: "bun-code",
  title: "Runtime essentials",
  summary: "Short summary.",
  description: "Bun runtime essentials. Use when writing Bun code.",
  guidance: ["Use Bun.sleep."],
  related: [{ skill: "bun-file-io", kind: "see-also", why: "File helpers." }],
  references: [
    { slug: "runtime", title: "Runtime", when: "When you need runtime helpers.", entries: [entry] },
    {
      slug: "expermimental",
      title: "Experimental",
      when: "When trying new APIs.",
      entries: [{ ...entry, id: "bun-code:Bun.new", api: "Bun.new()", replaces: [], status: "experimental", since: "1.5.0" }],
    },
  ],
};

describe("formatSince", () => {
  test("renders pre-1.5 as ≤1.4 and leaves versions alone", () => {
    expect(formatSince("pre-1.5")).toBe("≤1.4");
    expect(formatSince("1.5.0")).toBe("1.5.0");
  });
});

describe("renderEntryRow", () => {
  test("renders a 7-column markdown row, escaping pipes and marking new capabilities", () => {
    const row = renderEntryRow(entry);
    const cells = row.split(" | ");
    expect(cells.length).toBe(7);
    expect(row).toContain("`Bun.sleep(ms)`");
    expect(row).toContain("Sleep \\| pause a script");
    expect(row).toContain("`setTimeout`");
    expect(row).toContain("≤1.4");
    expect(row).toContain("[docs](https://bun.sh/docs/runtime/utils)");
    expect(row).not.toContain("_(experimental)_");

    const newer = renderEntryRow({ ...entry, replaces: [], status: "experimental", since: "1.5.0" });
    expect(newer).toContain("— (new)");
    expect(newer).toContain("_(experimental)_");
    expect(newer).toContain("1.5.0");
  });
});

describe("renderSkill", () => {
  test("renders SKILL.md with frontmatter, rules, reference map and related skills", () => {
    const md = renderSkillMd(sample);
    expect(md.startsWith("---\nname: bun-code\ndescription: ")).toBe(true);
    const frontmatter = md.split("---")[1];
    const descLine = frontmatter.split("\n").find((l) => l.startsWith("description: "))!;
    expect(JSON.parse(descLine.slice("description: ".length))).toBe(sample.description);
    expect(md).toContain("## Rules");
    expect(md).toContain("- Use Bun.sleep.");
    expect(md).toContain("- [Runtime](references/runtime.md) — When you need runtime helpers.");
    expect(md).toContain("## Related skills");
    expect(md).toContain("`bun-file-io` (see-also) — File helpers.");
  });

  test("renders one file per reference with table header", () => {
    const rendered = renderSkill(sample);
    expect(rendered.files.map((f) => f.path)).toEqual([
      "bun-code/SKILL.md",
      "bun-code/references/runtime.md",
      "bun-code/references/expermimental.md",
    ]);
    const ref = rendered.files[1].content;
    expect(ref).toContain("| API | What | Replaces | Better | Worse | Since | Docs |");
    expect(ref).toContain("| --- | --- | --- | --- | --- | --- | --- |");
    expect(ref).toContain("Bun.sleep(ms)");
  });
});

describe("plugin manifests", () => {
  test("plugin.json lists every skill directory and the package version", () => {
    const json = JSON.parse(renderPluginJson("1.5.0", SKILLS));
    expect(json.name).toBe("bun-agent-skills");
    expect(json.version).toBe("1.5.0");
    expect(json.skills.length).toBe(SKILLS.length);
    expect(json.skills).toContain("skills/bun-code");
    expect(json.skills).toContain("skills/bun-node-compatibility");
  });

  test("marketplace.json points at the repo root", () => {
    const json = JSON.parse(renderMarketplaceJson("1.5.0"));
    expect(json.plugins[0].name).toBe("bun-agent-skills");
    expect(json.plugins[0].source).toBe("./");
    expect(json.plugins[0].version).toBe("1.5.0");
  });
});
