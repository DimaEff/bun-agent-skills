import { describe, expect, test } from "bun:test";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");

function runMirrorCheck(args: string[]) {
  const proc = Bun.spawn([process.execPath, "src/mirror-check.ts", ...args], { cwd: ROOT, stdout: "pipe", stderr: "pipe" });
  return Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text(), proc.exited]).then(
    ([stdout, stderr, exitCode]) => ({ stdout, stderr, exitCode }),
  );
}

describe("mirror-check", () => {
  test("passes when the Bun line matches package major.minor (any patch)", async () => {
    const pkg = (await Bun.file(join(ROOT, "package.json")).json()) as { version: string };
    const line = pkg.version.split(".").slice(0, 2).join(".");
    for (const bun of [`${line}.0`, `${line}.99`]) {
      const res = await runMirrorCheck(["--bun", bun]);
      expect(res.exitCode).toBe(0);
      expect(res.stdout).toContain("mirror-check: OK");
      expect(res.stdout).toContain(bun);
    }
  });

  test("fails with exit 1 when the Bun minor line is ahead", async () => {
    const pkg = (await Bun.file(join(ROOT, "package.json")).json()) as { version: string };
    const [major, minor] = pkg.version.split(".").map(Number);
    const nextLine = `${major}.${minor + 1}.0`;
    const res = await runMirrorCheck(["--bun", nextLine]);
    expect(res.exitCode).toBe(1);
    expect(res.stderr).toContain(`Bump the package to ${major}.${minor + 1}.0`);
  });

  test("fails when package line is ahead of an older Bun line", async () => {
    const res = await runMirrorCheck(["--bun", "1.4.0"]);
    expect(res.exitCode).toBe(1);
  });
});
