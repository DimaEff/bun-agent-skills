#!/usr/bin/env bun
/**
 * Verify the package's version line mirrors the current Bun minor:
 * package major.minor must equal the latest Bun major.minor.
 *
 *   bun run src/mirror-check.ts           # fetch latest Bun from npm registry
 *   bun run src/mirror-check.ts --bun 1.5.2  # compare against an explicit version (offline)
 */
const args = Bun.argv.slice(2);
let bunVersion: string | undefined;
const idx = args.indexOf("--bun");
if (idx !== -1) bunVersion = args[idx + 1];

if (!bunVersion) {
  const res = await fetch("https://registry.npmjs.org/-/package/bun/dist-tags");
  if (!res.ok) {
    console.error(`error: failed to fetch Bun dist-tags: ${res.status}`);
    process.exit(2);
  }
  const tags = (await res.json()) as { latest?: string };
  bunVersion = tags.latest;
}
if (!bunVersion) {
  console.error("error: could not determine latest Bun version");
  process.exit(2);
}

const pkg = (await Bun.file(`${import.meta.dir}/../package.json`).json()) as { version: string };
const minor = (v: string) => v.split(".").slice(0, 2).join(".");
const pkgLine = minor(pkg.version);
const bunLine = minor(bunVersion);

if (pkgLine === bunLine) {
  console.log(`mirror-check: OK — package ${pkg.version} targets Bun line ${bunLine} (latest Bun ${bunVersion})`);
} else {
  console.error(
    `mirror-check: package ${pkg.version} targets Bun line ${pkgLine}, but latest Bun is ${bunVersion} (line ${bunLine}). ` +
      `Bump the package to ${bunLine}.0 with the updated catalog.`,
  );
  process.exit(1);
}
