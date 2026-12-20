import type { CatalogEntry, SkillCatalog, SkillId, SkillMeta } from "./types.ts";

export function renderPluginJson(version: string, skills: SkillMeta[]): string {
  const plugin = {
    name: "bun-agent-skills",
    version,
    description:
      "Bun-native agent skills: compact, verified references for Bun APIs, tooling and Node.js compatibility (mirrors the Bun minor line).",
    license: "MIT",
    keywords: ["bun", "agent-skills", "skills", "claude-code", "codex", "cursor"],
    skills: skills.map((s) => `skills/${s.id}`),
  };
  return JSON.stringify(plugin, null, 2) + "\n";
}

export function renderMarketplaceJson(version: string): string {
  const marketplace = {
    name: "bun-agent-skills",
    owner: { name: "bun-agent-skills" },
    plugins: [
      {
        name: "bun-agent-skills",
        source: "./",
        version,
        description: "Compact Bun-native agent skills (mirrors the Bun minor line).",
        keywords: ["bun", "agent-skills", "skills"],
      },
    ],
  };
  return JSON.stringify(marketplace, null, 2) + "\n";
}

function cell(value: string): string {
  return value.replace(/\r?\n/g, " ").replace(/\|/g, "\\|").trim() || "—";
}

function code(value: string): string {
  const v = cell(value);
  return v === "—" ? v : "`" + v.replace(/`/g, "\\`") + "`";
}

function linkOrDash(url: string): string {
  return url ? `[docs](${url})` : "—";
}

export function formatSince(since: string): string {
  return since === "pre-1.5" ? "≤1.4" : since;
}

export function renderEntryRow(e: CatalogEntry): string {
  const replaces = e.replaces.length > 0 ? e.replaces.map((r) => "`" + r + "`").join(", ") : "— (new)";
  const status = e.status === "stable" ? "" : ` _(${e.status})_`;
  return (
    `| ${code(e.api)}${status} | ${cell(e.what)} | ${cell(replaces)} | ${cell(e.better)} | ${cell(e.worse)} | ${cell(formatSince(e.since))} | ${linkOrDash(e.docsUrl)} |`
  );
}

export function renderReference(skill: SkillCatalog, refIndex: number): string {
  const ref = skill.references[refIndex];
  const lines: string[] = [];
  lines.push(`# ${ref.title}`, "");
  lines.push(`> Reference for \`${skill.skill}\`. ${ref.when}`, "");
  lines.push("| API | What | Replaces | Better | Worse | Since | Docs |");
  lines.push("| --- | --- | --- | --- | --- | --- | --- |");
  for (const e of ref.entries) lines.push(renderEntryRow(e));
  lines.push("");
  return lines.join("\n");
}

export function renderSkillMd(skill: SkillCatalog): string {
  const lines: string[] = [];
  lines.push("---");
  lines.push(`name: ${skill.skill}`);
  lines.push(`description: ${JSON.stringify(skill.description)}`);
  lines.push("---");
  lines.push("");
  lines.push(`# ${skill.title}`);
  lines.push("");
  lines.push(skill.summary);
  lines.push("");
  if (skill.guidance.length > 0) {
    lines.push("## Rules");
    lines.push("");
    for (const g of skill.guidance) lines.push(`- ${g}`);
    lines.push("");
  }
  lines.push("## References");
  lines.push("");
  lines.push("Open only the reference you need; tables list *API | what it is | what it replaces | better | worse | since | docs*.");
  lines.push("");
  for (const ref of skill.references) {
    lines.push(`- [${ref.title}](references/${ref.slug}.md) — ${ref.when}`);
  }
  lines.push("");
  if (skill.related.length > 0) {
    lines.push("## Related skills");
    lines.push("");
    for (const rel of skill.related) {
      lines.push(`- \`${rel.skill}\` (${rel.kind}) — ${rel.why}`);
    }
    lines.push("");
  }
  return lines.join("\n");
}

export interface RenderedSkill {
  skill: SkillId;
  files: { path: string; content: string }[];
}

/** Render all files for a skill as paths relative to the `skills/` root. */
export function renderSkill(skill: SkillCatalog): RenderedSkill {
  const files: { path: string; content: string }[] = [
    { path: `${skill.skill}/SKILL.md`, content: renderSkillMd(skill) },
  ];
  skill.references.forEach((ref, i) => {
    files.push({ path: `${skill.skill}/references/${ref.slug}.md`, content: renderReference(skill, i) });
  });
  return { skill: skill.skill, files };
}
