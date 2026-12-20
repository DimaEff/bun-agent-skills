#!/usr/bin/env bun
import { parseArgs } from "node:util";
import type { SkillId } from "./types.ts";
import { PACK_IDS, PACKS, SKILLS, SKILL_IDS } from "./skills.ts";
import { resolveSkills } from "./catalog.ts";
import {
  installSkills,
  listInstalled,
  removeSkills,
  type AgentTarget,
  type InstallOptions,
  type InstallResult,
  type RemoveResult,
} from "./install.ts";
import { multiSelect, singleSelect, type Choice } from "./picker.ts";

const HELP = `bun-agent-skills — Bun-native agent skills (version mirrors the Bun minor line)

Usage:
  bunx @dimaeff/bun-agent-skills                 Interactive picker (TTY only)
  bunx @dimaeff/bun-agent-skills add [skills..]  Install skills (and/or --pack <name>)
  bunx @dimaeff/bun-agent-skills list            Show available skills, packs and what is installed
  bunx @dimaeff/bun-agent-skills remove [skills..] Uninstall installed skills
  bunx @dimaeff/bun-agent-skills update [skills..] Re-install installed skills from this package
  (after \`bun add -g @dimaeff/bun-agent-skills\` the binary is \`bun-agent-skills\`)

Options for add/remove/update/list:
  --pack <name>        Pack: ${PACK_IDS.join(" | ")} (repeatable, comma-separated)
  --all                add: same as --pack all · remove: remove every installed skill
  -a, --agent <kind>   claude (.claude/skills) | agents (.agents/skills) | all (default: all)
  -g, --global         Use the home directory instead of the project
  -f, --force          add: overwrite existing dirs not installed by this tool
  --no-deps            add: don't auto-install skills linked with "requires"
  --dry-run            Print what would happen without writing files
  -y, --yes            Never prompt (non-interactive)
  --cwd <dir>          Project directory (default: current directory)
  --json               list: machine-readable output

Other:
  -h, --help           Show this help
  -v, --version        Print package version
`;

const OPTIONS = {
  pack: { type: "string", multiple: true },
  agent: { type: "string", short: "a" },
  global: { type: "boolean", short: "g" },
  force: { type: "boolean", short: "f" },
  "dry-run": { type: "boolean" },
  "no-deps": { type: "boolean" },
  yes: { type: "boolean", short: "y" },
  all: { type: "boolean" },
  cwd: { type: "string" },
  json: { type: "boolean" },
  help: { type: "boolean", short: "h" },
  version: { type: "boolean", short: "v" },
} as const;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function packageVersion(): string {
  return (require("../package.json") as { version: string }).version;
}

function parseAgent(value: unknown): AgentTarget {
  if (value === undefined) return "all";
  if (value === "claude" || value === "agents" || value === "all") return value;
  fail(`invalid --agent ${JSON.stringify(value)} (expected claude | agents | all)`);
}

function packNames(value: unknown): string[] {
  const list = Array.isArray(value) ? value : value ? [value] : [];
  return (list as string[]).flatMap((v) => v.split(",").map((s) => s.trim()).filter(Boolean));
}

function cwdFrom(value: unknown): string {
  return typeof value === "string" && value.length > 0 ? value : process.cwd();
}

function printInstallSummary(res: InstallResult, dryRun: boolean, prefix = "") {
  const verb = dryRun ? "would install" : "installed";
  for (const item of res.installed) {
    console.log(`${prefix}✔ ${verb} ${item.skill} → ${item.targets.join(", ")}`);
  }
  for (const s of res.skipped) console.error(`${prefix}✖ skipped ${s.skill}: ${s.reason}`);
}

function printRemoveSummary(res: RemoveResult) {
  for (const r of res.removed) {
    console.log(`${res.dryRun ? "would remove" : "✔ removed"} ${r.skill} from ${r.targets.join(", ")}`);
  }
  for (const n of res.notFound) console.error(`✖ not installed: ${n}`);
}

interface InteractiveSelection {
  skills: SkillId[];
  agent: AgentTarget;
  global: boolean;
}

async function runInteractive(initial: { cwd: string; global: boolean; agent: AgentTarget }): Promise<InteractiveSelection | null> {
  const packIdx = await singleSelect(
    "Start from a pack",
    [
      ...PACK_IDS.map((p) => ({ label: p, hint: `${PACKS[p].length} skills` })),
      { label: "custom", hint: "start with nothing selected" },
    ],
    0,
  );
  if (packIdx === null) return null;
  const presetName = packIdx < PACK_IDS.length ? PACK_IDS[packIdx] : null;
  const preset = presetName ? new Set<SkillId>(PACKS[presetName]) : new Set<SkillId>();

  const choices: Choice[] = SKILLS.map((s) => ({
    label: s.id,
    hint: `${s.category}${s.packs.length === 0 ? " · not in packs" : ""}`,
  }));
  const pickedIdx = await multiSelect(
    "Select skills",
    choices,
    SKILL_IDS.map((id) => preset.has(id)),
  );
  if (pickedIdx === null) return null;
  const skills = pickedIdx.map((i) => SKILL_IDS[i]);
  if (skills.length === 0) {
    console.error("error: no skills selected");
    return null;
  }

  const agentIdx = await singleSelect(
    "Where to install",
    [
      { label: "Both (.claude/skills + .agents/skills)", hint: "Claude Code + Codex/Cursor/OpenCode" },
      { label: "Claude Code only (.claude/skills)" },
      { label: "Agents only (.agents/skills)", hint: "Codex, Cursor, OpenCode, …" },
    ],
    initial.agent === "agents" ? 2 : 0,
  );
  if (agentIdx === null) return null;
  const agent: AgentTarget = agentIdx === 0 ? "all" : agentIdx === 1 ? "claude" : "agents";

  const scopeIdx = await singleSelect(
    "Scope",
    [
      { label: "Project", hint: `${initial.cwd}/skills-lock.json` },
      { label: "Global", hint: "~/.claude/skills and ~/.agents/skills" },
    ],
    initial.global ? 1 : 0,
  );
  if (scopeIdx === null) return null;

  return { skills, agent, global: scopeIdx === 1 };
}

async function cmdAdd(args: string[]) {
  const { values, positionals } = parseArgs({ args, allowPositionals: true, options: OPTIONS, strict: false });
  if (values.version) return void console.log(packageVersion());
  if (values.help) return void console.log(HELP);

  const cwd = cwdFrom(values.cwd);
  const packs = packNames(values.pack);
  if (values.all) packs.push("all");
  let agent = parseAgent(values.agent);
  let globalScope = !!values.global;
  const withDeps = !values["no-deps"];
  const dryRun = !!values["dry-run"];
  const nothingPicked = positionals.length === 0 && packs.length === 0;
  const interactiveAllowed = process.stdin.isTTY && !values.yes && nothingPicked;

  let skills: SkillId[];
  if (interactiveAllowed) {
    const picked = await runInteractive({ cwd, global: globalScope, agent });
    if (!picked) {
      process.exitCode = 130;
      return;
    }
    skills = picked.skills;
    agent = picked.agent;
    globalScope = picked.global;
  } else {
    if (nothingPicked) {
      console.error(
        "error: nothing selected — pass skill names, --pack <name> or --pack all (or run in a TTY for the interactive picker)",
      );
      process.exit(1);
    }
    const resolved = await resolveSkills(positionals, { packs, withDeps });
    if (resolved.unknown.length > 0) {
      fail(`unknown skill or pack: ${resolved.unknown.join(", ")} (see \`bun-agent-skills list\`)`);
    }
    skills = resolved.skills;
  }

  const opts: InstallOptions = { cwd, global: globalScope, agent, force: !!values.force, dryRun };
  if (dryRun) {
    console.log(`DRY RUN — project: ${cwd}, scope: ${globalScope ? "global" : "project"}, agent: ${agent}`);
  }
  const res = await installSkills(skills, opts);
  printInstallSummary(res, dryRun);
  if (res.skipped.length > 0) process.exit(1);
}

async function cmdList(args: string[]) {
  const { values } = parseArgs({ args, allowPositionals: true, options: OPTIONS, strict: false });
  if (values.help) return void console.log(HELP);
  const cwd = cwdFrom(values.cwd);
  const agent = parseAgent(values.agent);
  const projectInstalled = new Map((await listInstalled({ cwd, global: false, agent })).map((s) => [s.skill, s]));
  const globalInstalled = new Map((await listInstalled({ cwd, global: true, agent })).map((s) => [s.skill, s]));

  if (values.json) {
    const out = SKILLS.map((s) => ({
      id: s.id,
      title: s.title,
      category: s.category,
      packs: s.packs,
      installed: {
        project: projectInstalled.get(s.id)?.targets ?? {},
        global: globalInstalled.get(s.id)?.targets ?? {},
      },
    }));
    console.log(JSON.stringify({ version: packageVersion(), packs: PACKS, skills: out }, null, 2));
    return;
  }

  console.log(`bun-agent-skills ${packageVersion()} — mirrors the Bun minor line\n`);
  console.log("Skills:");
  for (const s of SKILLS) {
    const proj = Object.keys(projectInstalled.get(s.id)?.targets ?? {});
    const glob = Object.keys(globalInstalled.get(s.id)?.targets ?? {});
    const marks: string[] = [];
    if (proj.length) marks.push(`project:${proj.join("+")}`);
    if (glob.length) marks.push(`global:${glob.join("+")}`);
    const status = marks.length ? ` [installed ${marks.join(" ")}]` : "";
    console.log(`  ${s.id.padEnd(24)} ${s.title}${status}`);
  }
  console.log("\nPacks:");
  for (const p of PACK_IDS) console.log(`  ${p.padEnd(10)} ${PACKS[p].length} skills: ${PACKS[p].join(", ")}`);
  const unpacked = SKILLS.filter((s) => s.packs.length === 0).map((s) => s.id);
  console.log(`\nNot in any pack (install by name or --pack all): ${unpacked.join(", ")}`);
}

async function cmdRemove(args: string[]) {
  const { values, positionals } = parseArgs({ args, allowPositionals: true, options: OPTIONS, strict: false });
  if (values.help) return void console.log(HELP);
  const cwd = cwdFrom(values.cwd);
  const agent = parseAgent(values.agent);
  const globalScope = !!values.global;
  const dryRun = !!values["dry-run"];

  let names = positionals;
  if (values.all) {
    names = (await listInstalled({ cwd, global: globalScope, agent })).map((s) => s.skill);
  }
  if (names.length === 0) {
    console.error("error: nothing to remove — pass skill names or --all");
    process.exit(1);
  }
  const res = await removeSkills(names, { cwd, global: globalScope, agent, dryRun });
  printRemoveSummary(res);
  if (res.notFound.length > 0) process.exit(1);
}

async function cmdUpdate(args: string[]) {
  const { values, positionals } = parseArgs({ args, allowPositionals: true, options: OPTIONS, strict: false });
  if (values.help) return void console.log(HELP);
  const cwd = cwdFrom(values.cwd);
  const agent = parseAgent(values.agent);
  const globalScope = !!values.global;
  const dryRun = !!values["dry-run"];

  const installed = await listInstalled({ cwd, global: globalScope, agent });
  let skills: SkillId[];
  if (positionals.length > 0) {
    const unknown = positionals.filter((p) => !(SKILL_IDS as string[]).includes(p));
    if (unknown.length > 0) fail(`unknown skill: ${unknown.join(", ")}`);
    skills = positionals as SkillId[];
  } else {
    skills = installed.map((s) => s.skill);
  }
  if (skills.length === 0) {
    console.log("nothing installed to update");
    return;
  }
  let hadErrors = false;
  for (const skill of skills) {
    const cur = installed.find((s) => s.skill === skill);
    const kinds = cur ? (Object.keys(cur.targets) as AgentTarget[]) : [agent];
    const res = await installSkills([skill], {
      cwd,
      global: globalScope,
      agent: kinds.length > 1 ? "all" : kinds[0],
      force: true,
      dryRun,
    });
    printInstallSummary(res, dryRun);
    if (res.skipped.length > 0) hadErrors = true;
  }
  if (hadErrors) process.exit(1);
}

async function main() {
  const argv = Bun.argv.slice(2);
  const cmd = argv[0];
  if (cmd === "add" || cmd === "install" || cmd === "i") return cmdAdd(argv.slice(1));
  if (cmd === "list" || cmd === "ls") return cmdList(argv.slice(1));
  if (cmd === "remove" || cmd === "rm" || cmd === "uninstall") return cmdRemove(argv.slice(1));
  if (cmd === "update") return cmdUpdate(argv.slice(1));
  if (cmd === "-h" || cmd === "--help" || cmd === "help") return void console.log(HELP);
  if (cmd === "-v" || cmd === "--version" || cmd === "version") return void console.log(packageVersion());
  if (cmd === undefined) {
    if (!process.stdin.isTTY) {
      console.error(
        "error: no command given in non-interactive mode. Run `bun-agent-skills --help` or `bun-agent-skills add --pack all --yes`.",
      );
      process.exit(1);
    }
    return cmdAdd([]);
  }
  fail(`unknown command ${JSON.stringify(cmd)}. Run \`bun-agent-skills --help\`.`);
}

if (import.meta.main) {
  await main();
}
