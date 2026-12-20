import { describe, expect, test } from "bun:test";
import type { CatalogEntry, SkillCatalog } from "../src/types.ts";
import { validateCatalogAll, validateEntry, validateSkillCatalog } from "../src/validate.ts";
import { SKILL_IDS } from "../src/skills.ts";

function entry(overrides: Partial<CatalogEntry> = {}): CatalogEntry {
  return {
    id: "bun-code:Bun.sleep",
    api: "Bun.sleep(ms: number | Date): Promise<void>",
    what: "Promise-based sleep",
    replaces: ["setTimeout"],
    better: "No callback plumbing",
    worse: "",
    since: "pre-1.5",
    docsUrl: "https://bun.sh/docs/runtime/utils#bun-sleep",
    tags: ["runtime"],
    status: "stable",
    evidence: [{ type: "docs", url: "https://bun.sh/docs/runtime/utils" }],
    ...overrides,
  };
}

function catalog(overrides: Partial<SkillCatalog> = {}): SkillCatalog {
  return {
    skill: "bun-code",
    title: "Bun runtime essentials",
    summary: "Runtime essentials.",
    description: "Bun runtime utilities. Use when writing Bun code.",
    guidance: ["Prefer Bun.* helpers."],
    related: [],
    references: [
      {
        slug: "runtime",
        title: "Runtime",
        when: "When you need runtime helpers.",
        entries: [entry()],
      },
    ],
    ...overrides,
  };
}

describe("validateEntry", () => {
  test("accepts a well-formed entry", () => {
    const errors: string[] = [];
    const warnings: string[] = [];
    validateEntry(entry(), "bun-code", "bun-code/runtime", errors, warnings);
    expect(errors).toEqual([]);
    expect(warnings).toEqual([]);
  });

  test("flags wrong id prefix, bad since, bad docsUrl, empty evidence", () => {
    const errors: string[] = [];
    validateEntry(
      entry({ id: "bun-http:Bun.sleep", since: "1.5", docsUrl: "https://example.com", evidence: [] }),
      "bun-code",
      "bun-code/runtime",
      errors,
      [],
    );
    expect(errors.some((e) => e.includes('id must start with "bun-code:"'))).toBe(true);
    expect(errors.some((e) => e.includes("since must be semver"))).toBe(true);
    expect(errors.some((e) => e.includes("docsUrl should point at"))).toBe(true);
    expect(errors.some((e) => e.includes("at least one evidence item"))).toBe(true);
  });

  test("warns on overly long fields", () => {
    const warnings: string[] = [];
    validateEntry(entry({ what: "x".repeat(200), better: "y".repeat(250) }), "bun-code", "bun-code/runtime", [], warnings);
    expect(warnings.length).toBe(2);
  });

  test("accepts pre-1.5 and exact semver for since", () => {
    for (const since of ["pre-1.5", "1.4.3", "1.5.0"]) {
      const errors: string[] = [];
      validateEntry(entry({ since }), "bun-code", "where", errors, []);
      expect(errors).toEqual([]);
    }
  });
});

describe("validateSkillCatalog", () => {
  test("accepts a valid catalog", () => {
    const errors: string[] = [];
    const warnings: string[] = [];
    validateSkillCatalog(catalog(), errors, warnings);
    expect(errors).toEqual([]);
    expect(warnings).toEqual([]);
  });

  test("warns when description lacks a Use when trigger", () => {
    const warnings: string[] = [];
    validateSkillCatalog(catalog({ description: "Bun runtime utilities." }), [], warnings);
    expect(warnings.some((w) => w.includes("Use when"))).toBe(true);
  });

  test("rejects self-related, unknown skills, duplicate ids, empty references", () => {
    const errors: string[] = [];
    validateSkillCatalog(
      catalog({
        related: [
          { skill: "bun-code", kind: "see-also", why: "self" },
          { skill: "bun-nope" as any, kind: "see-also", why: "unknown" },
        ],
        references: [
          { slug: "runtime", title: "Runtime", when: "x", entries: [entry()] },
          { slug: "runtime", title: "Runtime", when: "x", entries: [entry()] },
        ],
      }),
      errors,
      [],
    );
    expect(errors.some((e) => e.includes("cannot point to itself"))).toBe(true);
    expect(errors.some((e) => e.includes("is unknown"))).toBe(true);
    expect(errors.some((e) => e.includes("duplicate reference slug"))).toBe(true);
    expect(errors.some((e) => e.includes("duplicate entry id"))).toBe(true);
  });

  test("reports missing catalogs", () => {
    const { errors, missing } = validateCatalogAll([catalog()]);
    expect(missing.length).toBe(SKILL_IDS.length - 1);
    expect(errors.some((e) => e.includes("missing catalogs"))).toBe(true);
  });
});
