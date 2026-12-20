import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadCatalog } from "../src/catalog.ts";

const ROOT = join(import.meta.dir, "..");
const CLI = join(ROOT, "src/cli.ts");
const PKG = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8")) as { version: string };

const tmpDirs: string[] = [];

async function makeProject(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), "bun-agent-skills-cli-"));
  tmpDirs.push(dir);
  return dir;
}

async function cli(args: string[]) {
  const proc = Bun.spawn([process.execPath, CLI, ...args], {
    cwd: ROOT,
    stdin: "ignore",
    stdout: "pipe",
    stderr: "pipe",
  });
  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  return { stdout, stderr, exitCode };
}

async function exists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

let requiresPair: { skill: string; dep: string } | null = null;

beforeAll(async () => {
  // Make sure skills/ is built from the catalogs.
  const gen = Bun.spawn([process.execPath, "src/generate.ts"], { cwd: ROOT, stdout: "pipe", stderr: "pipe" });
  const code = await gen.exited;
  if (code !== 0) throw new Error(`generate failed: ${await new Response(gen.stderr).text()}`);

  for (const c of await loadCatalog()) {
    const rel = c.related.find((r) => r.kind === "requires");
    if (rel) {
      requiresPair = { skill: c.skill, dep: rel.skill };
      break;
    }
  }
});

afterAll(async () => {
  for (const dir of tmpDirs) await rm(dir, { recursive: true, force: true });
});

describe("cli basics", () => {
  test("--version prints the package version", async () => {
    const res = await cli(["--version"]);
    expect(res.exitCode).toBe(0);
    expect(res.stdout.trim()).toBe(PKG.version);
  });

  test("--help prints usage", async () => {
    const res = await cli(["--help"]);
    expect(res.exitCode).toBe(0);
    expect(res.stdout).toContain("Usage:");
    expect(res.stdout).toContain("--pack");
  });

  test("unknown command fails", async () => {
    const res = await cli(["frobnicate"]);
    expect(res.exitCode).toBe(1);
    expect(res.stderr).toContain("unknown command");
  });

  test("no command outside a TTY fails with a helpful error", async () => {
    const res = await cli([]);
    expect(res.exitCode).toBe(1);
    expect(res.stderr).toContain("non-interactive");
  });

  test("add with nothing selected outside a TTY fails", async () => {
    const cwd = await makeProject();
    const res = await cli(["add", "--cwd", cwd]);
    expect(res.exitCode).toBe(1);
    expect(res.stderr).toContain("nothing selected");
  });
});

describe("cli add", () => {
  test("adds a skill for claude only and writes a v2-compatible lockfile", async () => {
    const cwd = await makeProject();
    const res = await cli(["add", "bun-code", "-a", "claude", "--cwd", cwd]);
    expect(res.exitCode).toBe(0);
    expect(res.stdout).toContain("installed bun-code");

    const skillMd = join(cwd, ".claude/skills/bun-code/SKILL.md");
    expect(await exists(skillMd)).toBe(true);
    expect(await exists(join(cwd, ".claude/skills/bun-code/references"))).toBe(true);
    expect(await exists(join(cwd, ".agents/skills/bun-code/SKILL.md"))).toBe(false);

    const lock = JSON.parse(await readFile(join(cwd, "skills-lock.json"), "utf8"));
    expect(lock.version).toBe(2);
    const entry = lock.skills["bun-code"];
    expect(entry.source).toBe("bun-agent-skills");
    expect(entry.sourceType).toBe("npm");
    expect(entry.skillPath).toBe("skills/bun-code/SKILL.md");
    expect(entry.version).toBe(PKG.version);
    expect(entry.computedHash).toMatch(/^[0-9a-f]{64}$/);
  });

  test("default agent installs to both .claude/skills and .agents/skills", async () => {
    const cwd = await makeProject();
    const res = await cli(["add", "bun-code", "--cwd", cwd]);
    expect(res.exitCode).toBe(0);
    expect(await exists(join(cwd, ".claude/skills/bun-code/SKILL.md"))).toBe(true);
    expect(await exists(join(cwd, ".agents/skills/bun-code/SKILL.md"))).toBe(true);
  });

  test("--agent agents writes only .agents/skills", async () => {
    const cwd = await makeProject();
    const res = await cli(["add", "bun-code", "--agent", "agents", "--cwd", cwd]);
    expect(res.exitCode).toBe(0);
    expect(await exists(join(cwd, ".agents/skills/bun-code/SKILL.md"))).toBe(true);
    expect(await exists(join(cwd, ".claude/skills/bun-code/SKILL.md"))).toBe(false);
  });

  test("--dry-run reports actions without writing anything", async () => {
    const cwd = await makeProject();
    const res = await cli(["add", "bun-code", "--dry-run", "--cwd", cwd]);
    expect(res.exitCode).toBe(0);
    expect(res.stdout).toContain("DRY RUN");
    expect(res.stdout).toContain("would install bun-code");
    expect(await exists(join(cwd, ".claude/skills/bun-code/SKILL.md"))).toBe(false);
    expect(await exists(join(cwd, ".agents/skills/bun-code/SKILL.md"))).toBe(false);
    expect(await exists(join(cwd, "skills-lock.json"))).toBe(false);
  });

  test("refuses to overwrite a directory it does not own unless --force", async () => {
    const cwd = await makeProject();
    const dir = join(cwd, ".claude/skills/bun-code");
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, "SKILL.md"), "foreign skill\n");

    const refused = await cli(["add", "bun-code", "-a", "claude", "--cwd", cwd]);
    expect(refused.exitCode).toBe(1);
    expect(refused.stderr).toContain("skipped bun-code");
    expect(await readFile(join(dir, "SKILL.md"), "utf8")).toBe("foreign skill\n");

    const forced = await cli(["add", "bun-code", "-a", "claude", "--force", "--cwd", cwd]);
    expect(forced.exitCode).toBe(0);
    expect(await readFile(join(dir, "SKILL.md"), "utf8")).toContain("name: bun-code");
  });

  test("re-installing a skill recorded in the lockfile needs no --force", async () => {
    const cwd = await makeProject();
    expect((await cli(["add", "bun-code", "-a", "claude", "--cwd", cwd])).exitCode).toBe(0);
    const again = await cli(["add", "bun-code", "-a", "claude", "--cwd", cwd]);
    expect(again.exitCode).toBe(0);
    expect(again.stdout).toContain("installed bun-code");
  });

  test("auto-installs `requires` dependencies, --no-deps disables it", async () => {
    expect(requiresPair).not.toBeNull();
    const { skill, dep } = requiresPair!;

    const withDeps = await makeProject();
    const res1 = await cli(["add", skill, "-a", "claude", "--cwd", withDeps]);
    expect(res1.exitCode).toBe(0);
    expect(await exists(join(withDeps, ".claude/skills", dep, "SKILL.md"))).toBe(true);

    const noDeps = await makeProject();
    const res2 = await cli(["add", skill, "-a", "claude", "--no-deps", "--cwd", noDeps]);
    expect(res2.exitCode).toBe(0);
    if (dep !== skill) {
      // only assert absence when the dep isn't a pack-mate installed explicitly
      expect(await exists(join(noDeps, ".claude/skills", dep, "SKILL.md"))).toBe(false);
    }
  });

  test("--pack installs the pack's skills and --all installs everything", async () => {
    const cwd1 = await makeProject();
    const res1 = await cli(["add", "--pack", "backend", "--yes", "-a", "claude", "--cwd", cwd1]);
    expect(res1.exitCode).toBe(0);
    for (const s of ["bun-http", "bun-sqlite", "bun-sql", "bun-backend-test", "bun-test"]) {
      expect(await exists(join(cwd1, ".claude/skills", s, "SKILL.md"))).toBe(true);
    }
    expect(await exists(join(cwd1, ".claude/skills/bun-frontend/SKILL.md"))).toBe(false);

    const cwd2 = await makeProject();
    const res2 = await cli(["add", "--all", "-a", "claude", "--cwd", cwd2]);
    expect(res2.exitCode).toBe(0);
    const lock = JSON.parse(await readFile(join(cwd2, "skills-lock.json"), "utf8"));
    expect(Object.keys(lock.skills).length).toBe(26);
  });

  test("--pack accepts comma-separated and repeated values", async () => {
    const cwd = await makeProject();
    const res = await cli(["add", "--pack", "backend,frontend", "--pack", "all", "-a", "claude", "--cwd", cwd]);
    expect(res.exitCode).toBe(0);
    const lock = JSON.parse(await readFile(join(cwd, "skills-lock.json"), "utf8"));
    expect(Object.keys(lock.skills).length).toBe(26);
  });

  test("unpacked skills install by name", async () => {
    const cwd = await makeProject();
    const res = await cli(["add", "bun-ffi", "-a", "claude", "--cwd", cwd]);
    expect(res.exitCode).toBe(0);
    expect(await exists(join(cwd, ".claude/skills/bun-ffi/SKILL.md"))).toBe(true);
  });

  test("rejects unknown skills, unknown packs and invalid agents", async () => {
    const cwd = await makeProject();
    expect((await cli(["add", "does-not-exist", "--cwd", cwd])).exitCode).toBe(1);
    expect((await cli(["add", "--pack", "nope", "--yes", "--cwd", cwd])).exitCode).toBe(1);
    const badAgent = await cli(["add", "bun-code", "-a", "nope", "--cwd", cwd]);
    expect(badAgent.exitCode).toBe(1);
    expect(badAgent.stderr).toContain("invalid --agent");
  });

  test("global dry-run targets the home directory", async () => {
    const res = await cli(["add", "bun-code", "-g", "--dry-run"]);
    expect(res.exitCode).toBe(0);
    expect(res.stdout).toContain("scope: global");
    expect(res.stdout).toContain(".claude/skills/bun-code");
    expect(res.stdout).toContain(".agents/skills/bun-code");
  });
});

describe("cli list", () => {
  test("list --json reports all skills, packs and installed targets", async () => {
    const cwd = await makeProject();
    await cli(["add", "bun-code", "-a", "claude", "--cwd", cwd]);

    const res = await cli(["list", "--json", "--cwd", cwd]);
    expect(res.exitCode).toBe(0);
    const out = JSON.parse(res.stdout);
    expect(out.version).toBe(PKG.version);
    expect(out.skills.length).toBe(26);
    expect(Object.keys(out.packs).sort()).toEqual(["all", "backend", "frontend", "fullstack"]);
    const code = out.skills.find((s: any) => s.id === "bun-code");
    expect(code.installed.project.claude).toBe(join(cwd, ".claude/skills/bun-code"));
    expect(code.installed.project.agents).toBeUndefined();
    expect(code.installed.global).toEqual({});
    const http = out.skills.find((s: any) => s.id === "bun-http");
    expect(http.installed.project).toEqual({});
  });

  test("text list marks installed skills and shows packs", async () => {
    const cwd = await makeProject();
    await cli(["add", "bun-code", "-a", "claude", "--cwd", cwd]);
    const res = await cli(["list", "--cwd", cwd]);
    expect(res.exitCode).toBe(0);
    expect(res.stdout).toContain("bun-code");
    expect(res.stdout).toContain("installed project:claude");
    expect(res.stdout).toContain("Packs:");
    expect(res.stdout).toContain("Not in any pack");
  });
});

describe("cli remove and update", () => {
  test("remove deletes installed files and lock entries", async () => {
    const cwd = await makeProject();
    await cli(["add", "bun-code", "-a", "claude", "--cwd", cwd]);

    const res = await cli(["remove", "bun-code", "-a", "claude", "--cwd", cwd]);
    expect(res.exitCode).toBe(0);
    expect(await exists(join(cwd, ".claude/skills/bun-code/SKILL.md"))).toBe(false);
    const lock = JSON.parse(await readFile(join(cwd, "skills-lock.json"), "utf8"));
    expect(lock.skills["bun-code"]).toBeUndefined();

    const missing = await cli(["remove", "bun-code", "-a", "claude", "--cwd", cwd]);
    expect(missing.exitCode).toBe(1);
    expect(missing.stderr).toContain("not installed");
  });

  test("remove --all removes every installed skill", async () => {
    const cwd = await makeProject();
    await cli(["add", "bun-code", "bun-http", "-a", "claude", "--cwd", cwd]);
    const res = await cli(["remove", "--all", "-a", "claude", "--cwd", cwd]);
    expect(res.exitCode).toBe(0);
    expect(await exists(join(cwd, ".claude/skills/bun-code/SKILL.md"))).toBe(false);
    expect(await exists(join(cwd, ".claude/skills/bun-http/SKILL.md"))).toBe(false);
  });

  test("remove with no names fails", async () => {
    const cwd = await makeProject();
    const res = await cli(["remove", "--cwd", cwd]);
    expect(res.exitCode).toBe(1);
  });

  test("update restores modified installed files", async () => {
    const cwd = await makeProject();
    await cli(["add", "bun-code", "bun-http", "-a", "claude", "--cwd", cwd]);
    const target = join(cwd, ".claude/skills/bun-http/SKILL.md");
    await writeFile(target, "tampered\n");

    const res = await cli(["update", "bun-http", "--cwd", cwd]);
    expect(res.exitCode).toBe(0);
    expect(await readFile(target, "utf8")).not.toBe("tampered\n");
    expect(await readFile(target, "utf8")).toContain("name: bun-http");
    // the other installed skill was left alone
    expect(await exists(join(cwd, ".claude/skills/bun-code/SKILL.md"))).toBe(true);
  });

  test("update with nothing installed is a no-op", async () => {
    const cwd = await makeProject();
    const res = await cli(["update", "--cwd", cwd]);
    expect(res.exitCode).toBe(0);
    expect(res.stdout).toContain("nothing installed");
  });

  test("update rejects unknown skill names", async () => {
    const res = await cli(["update", "nope", "--cwd", await makeProject()]);
    expect(res.exitCode).toBe(1);
  });
});
