import { rm } from "node:fs/promises";
import { homedir } from "node:os";
import type { SkillId } from "./types.ts";
import { SKILL_IDS } from "./skills.ts";

export type AgentKind = "claude" | "agents";
export type AgentTarget = AgentKind | "all";

export const LOCK_SOURCE = "bun-agent-skills";
const PACKAGE_SKILLS_DIR = `${import.meta.dir}/../skills`;

export interface TargetOptions {
  cwd: string;
  global?: boolean;
  agent?: AgentTarget;
}

export interface InstallOptions extends TargetOptions {
  force?: boolean;
  dryRun?: boolean;
}

export interface LockSkillEntry {
  computedHash: string;
  skillPath: string;
  source: string;
  sourceType: string;
  version: string;
}

export interface Lockfile {
  version: number;
  skills: Record<string, LockSkillEntry>;
  [key: string]: unknown;
}

export interface TargetDir {
  agent: AgentKind;
  /** Skills root, e.g. <cwd>/.claude/skills */
  root: string;
}

export function resolveAgentKinds(agent: AgentTarget = "all"): AgentKind[] {
  return agent === "all" ? ["claude", "agents"] : [agent];
}

export function targetDirs(opts: TargetOptions): TargetDir[] {
  const base = opts.global ? homedir() : opts.cwd;
  return resolveAgentKinds(opts.agent).map((agent) => ({
    agent,
    root: agent === "claude" ? `${base}/.claude/skills` : `${base}/.agents/skills`,
  }));
}

export function lockfilePath(opts: TargetOptions): string {
  return opts.global ? `${homedir()}/.agents/skills-lock.json` : `${opts.cwd}/skills-lock.json`;
}

export async function readLockfile(path: string): Promise<Lockfile> {
  const file = Bun.file(path);
  if (!(await file.exists())) return { version: 2, skills: {} };
  const raw = (await file.json()) as Partial<Lockfile>;
  return {
    ...raw,
    version: typeof raw.version === "number" ? raw.version : 2,
    skills: raw.skills && typeof raw.skills === "object" ? raw.skills : {},
  };
}

export async function writeLockfile(path: string, lock: Lockfile): Promise<void> {
  await Bun.write(path, JSON.stringify(lock, null, 2) + "\n");
}

async function listSkillFiles(skillDir: string): Promise<string[]> {
  const files: string[] = [];
  for await (const rel of new Bun.Glob("**/*").scan({ cwd: skillDir, onlyFiles: true })) {
    files.push(rel.replaceAll("\\", "/"));
  }
  return files.sort();
}

/** sha256 over sorted relative paths + file contents of a skill directory. */
export async function hashSkillDir(skillDir: string): Promise<string> {
  const hasher = new Bun.CryptoHasher("sha256");
  for (const rel of await listSkillFiles(skillDir)) {
    hasher.update(rel);
    hasher.update("\0");
    hasher.update(new Uint8Array(await Bun.file(`${skillDir}/${rel}`).arrayBuffer()));
    hasher.update("\0");
  }
  return hasher.digest("hex");
}

export function packageVersion(): string {
  try {
    return (require("../package.json") as { version: string }).version;
  } catch {
    return "0.0.0";
  }
}

export interface InstallResult {
  installed: { skill: SkillId; targets: string[] }[];
  skipped: { skill: SkillId; reason: string }[];
  dryRun: boolean;
}

export async function installSkills(skills: SkillId[], opts: InstallOptions): Promise<InstallResult> {
  const targets = targetDirs(opts);
  const lockPath = lockfilePath(opts);
  const lock = await readLockfile(lockPath);
  const result: InstallResult = { installed: [], skipped: [], dryRun: !!opts.dryRun };
  const version = packageVersion();

  for (const skill of skills) {
    const srcDir = `${PACKAGE_SKILLS_DIR}/${skill}`;
    if (!(await Bun.file(`${srcDir}/SKILL.md`).exists())) {
      result.skipped.push({ skill, reason: `skill "${skill}" is not built in this package (run \`bun run generate\`)` });
      continue;
    }
    const owned = lock.skills[skill]?.source === LOCK_SOURCE;
    const conflicted = targets.filter(
      (t) => !owned && !opts.force && !opts.dryRun, // dry-run cannot statically know; report below
    );
    void conflicted;

    const files = await listSkillFiles(srcDir);
    const writtenTargets: string[] = [];
    let conflict: string | null = null;

    for (const t of targets) {
      const destDir = `${t.root}/${skill}`;
      const exists = await Bun.file(`${destDir}/SKILL.md`).exists();
      if (exists && !owned && !opts.force) {
        conflict = `${destDir} already exists and was not installed by ${LOCK_SOURCE} (use --force to overwrite)`;
        break;
      }
      if (opts.dryRun) {
        writtenTargets.push(destDir);
        continue;
      }
      if (exists) await rm(destDir, { recursive: true, force: true });
      for (const rel of files) {
        await Bun.write(`${destDir}/${rel}`, Bun.file(`${srcDir}/${rel}`));
      }
      writtenTargets.push(destDir);
    }

    if (conflict) {
      result.skipped.push({ skill, reason: conflict });
      continue;
    }

    result.installed.push({ skill, targets: writtenTargets });

    if (!opts.dryRun) {
      lock.skills[skill] = {
        computedHash: await hashSkillDir(srcDir),
        skillPath: `skills/${skill}/SKILL.md`,
        source: LOCK_SOURCE,
        sourceType: "npm",
        version,
      };
    }
  }

  if (!opts.dryRun && result.installed.length > 0) {
    await writeLockfile(lockPath, lock);
  }
  return result;
}

export interface RemoveResult {
  removed: { skill: string; targets: string[] }[];
  notFound: string[];
  dryRun: boolean;
}

export async function removeSkills(names: string[], opts: TargetOptions & { dryRun?: boolean }): Promise<RemoveResult> {
  const targets = targetDirs(opts);
  const lockPath = lockfilePath(opts);
  const lock = await readLockfile(lockPath);
  const result: RemoveResult = { removed: [], notFound: [], dryRun: !!opts.dryRun };

  for (const name of names) {
    const removedTargets: string[] = [];
    for (const t of targets) {
      const destDir = `${t.root}/${name}`;
      const exists = await Bun.file(`${destDir}/SKILL.md`).exists();
      if (!exists) continue;
      if (!opts.dryRun) await rm(destDir, { recursive: true, force: true });
      removedTargets.push(destDir);
    }
    if (removedTargets.length > 0) result.removed.push({ skill: name, targets: removedTargets });
    else result.notFound.push(name);
    if (!opts.dryRun && lock.skills[name]?.source === LOCK_SOURCE) delete lock.skills[name];
  }

  if (!opts.dryRun && result.removed.length > 0) {
    await writeLockfile(lockPath, lock);
  }
  return result;
}

export interface InstalledSkill {
  skill: SkillId;
  targets: Partial<Record<AgentKind, string>>;
}

/** Skills present in the given target dirs (detected by SKILL.md on disk). */
export async function listInstalled(opts: TargetOptions): Promise<InstalledSkill[]> {
  const targets = targetDirs(opts);
  const found: InstalledSkill[] = [];
  for (const skill of SKILL_IDS) {
    const entry: InstalledSkill = { skill, targets: {} };
    for (const t of targets) {
      const destDir = `${t.root}/${skill}`;
      if (await Bun.file(`${destDir}/SKILL.md`).exists()) entry.targets[t.agent] = destDir;
    }
    if (Object.keys(entry.targets).length > 0) found.push(entry);
  }
  return found;
}
