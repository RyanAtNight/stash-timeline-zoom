// Bundles src/entry.js and copies the manifest and stylesheet into dist/,
// named from the stashPlugin block in package.json.
import { build } from "esbuild";
import { copyFile, mkdir, readFile, rm } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const { stashPlugin: plugin } = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
const dist = path.join(root, "dist");
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await build({
  entryPoints: [path.join(root, "src", "entry.js")],
  outfile: path.join(dist, plugin.js),
  bundle: true,
  format: "iife",
  target: ["chrome110", "firefox110"],
  minify: false,
  sourcemap: false,
  legalComments: "none",
});
// Stash names a plugin after its manifest file, so plugin.yml ships as <id>.yml.
await copyFile(path.join(root, "src", "plugin.yml"), path.join(dist, `${plugin.id}.yml`));
if (plugin.css) await copyFile(path.join(root, "src", plugin.css), path.join(dist, plugin.css));
console.log(`Built ${[`${plugin.id}.yml`, plugin.js, plugin.css].filter(Boolean).join(", ")} in dist/`);
