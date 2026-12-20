#!/usr/bin/env bun
/**
 * Render skills/<name>/{SKILL.md,references/*.md} from src/catalog/*.json.
 *
 *   bun run src/generate.ts          # write files
 *   bun run src/generate.ts --check  # verify files on disk are up to date, exit 1 if not
 *
 * Uses only Bun built-ins (Bun.file, Bun.write, Bun.Glob) so there are no runtime deps.
 */
import { loadCatalog } from "./catalog.ts";
import { renderMarketplaceJson, renderPluginJson, renderSkill } from "./render.ts";
import { validateCatalogAll } from "./validate.ts";
import { SKILLS } from "./skills.ts";

const SKILLS_DIR = `${import.meta.dir}/../skills`;
const ROOT_DIR = `${import.meta.dir}/..`;

export interface GenerateResult {
  written: string[];
  stale: string[];
  errors: string[];
  warnings: string[];
}

export async function generate(opts: { check?: boolean; quiet?: boolean } = {}): Promise<GenerateResult> {
  const catalogs = await loadCatalog();
  const { errors, warnings } = validateCatalogAll(catalogs);
  const written: string[] = [];
  const stale: string[] = [];

  if (errors.length === 0) {
    const expected = new Set<string>();
    for (const catalog of catalogs) {
      const rendered = renderSkill(catalog);
      for (const file of rendered.files) {
        const abs = `${SKILLS_DIR}/${file.path}`;
        expected.add(abs);
        const exists = await Bun.file(abs).exists();
        const current = exists ? await Bun.file(abs).text() : null;
        if (current !== file.content) {
          if (opts.check) stale.push(file.path);
          else {
            await Bun.write(abs, file.content);
            written.push(file.path);
          }
        }
      }
    }
    // Remove stale files inside skills/<known-skill>/ that we no longer render.
    if (!opts.check) {
      const known = new Set(catalogs.map((c) => c.skill));
      for await (const abs of new Bun.Glob("*/**").scan({ cwd: SKILLS_DIR, onlyFiles: true })) {
        const full = `${SKILLS_DIR}/${abs}`;
        const skill = abs.split("/")[0];
        if (known.has(skill as any) && !expected.has(full)) {
          await Bun.spawn(["rm", "-f", full]).exited;
        }
      }
    }

    // Keep Claude plugin manifests in sync with package version + skill list.
    const pkg = (await Bun.file(`${ROOT_DIR}/package.json`).json()) as { version: string };
    for (const [file, content] of [
      [".claude-plugin/plugin.json", renderPluginJson(pkg.version, SKILLS)],
      [".claude-plugin/marketplace.json", renderMarketplaceJson(pkg.version)],
    ] as const) {
      const abs = `${ROOT_DIR}/${file}`;
      const current = (await Bun.file(abs).exists()) ? await Bun.file(abs).text() : null;
      if (current !== content) {
        if (opts.check) stale.push(file);
        else {
          await Bun.write(abs, content);
          written.push(file);
        }
      }
    }
  }

  if (!opts.quiet) {
    for (const w of warnings) console.warn(`warn: ${w}`);
    for (const e of errors) console.error(`error: ${e}`);
    if (opts.check) {
      if (stale.length > 0) {
        console.error(`generate --check: out of date:\n  ${stale.join("\n  ")}`);
      } else if (errors.length === 0) {
        console.log(`generate --check: OK (${catalogs.length} skills up to date)`);
      }
    } else if (errors.length === 0) {
      console.log(`generated ${written.length} file(s) for ${catalogs.length} skill(s)`);
    }
  }

  return { written, stale, errors, warnings };
}

if (import.meta.main) {
  const check = process.argv.includes("--check");
  const res = await generate({ check });
  if (res.errors.length > 0 || res.stale.length > 0) process.exit(1);
}
