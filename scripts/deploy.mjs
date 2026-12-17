// Builds, copies dist/ into Stash's plugins folder, checks the copies' hashes
// and reloads Stash's plugins through the API key in config.yml.
// Override the Stash folder with STASH_CONFIG_DIR. To remove the plugin,
// delete its folder and reload plugins.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

const root = process.cwd();
const { stashPlugin: plugin } = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
const configRoot = process.env.STASH_CONFIG_DIR || path.join(homedir(), "stash-config");
const target = path.join(configRoot, "plugins", plugin.id);
const files = [`${plugin.id}.yml`, plugin.js, plugin.css].filter(Boolean);

function sha256(file) {
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}

execFileSync(process.execPath, [path.join(root, "scripts", "build.mjs")], { cwd: root, stdio: "inherit" });
mkdirSync(target, { recursive: true });
for (const name of files) {
  const source = path.join(root, "dist", name);
  const installed = path.join(target, name);
  copyFileSync(source, installed);
  if (sha256(source) !== sha256(installed)) throw new Error(`Hash mismatch after copying ${name}`);
}

const configText = readFileSync(path.join(configRoot, "config.yml"), "utf8");
const key = /^api_key:\s*(\S+)/m.exec(configText)?.[1];
if (!key) throw new Error("Stash API key was not found in config.yml");

async function graphql(query) {
  const response = await fetch("http://127.0.0.1:9999/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json", ApiKey: key },
    body: JSON.stringify({ query }),
  });
  if (!response.ok) throw new Error(`Stash GraphQL HTTP ${response.status}`);
  const payload = await response.json();
  if (payload.errors?.length) throw new Error(payload.errors.map((error) => error.message).join("; "));
  return payload.data;
}

const reload = await graphql("mutation PluginReload { reloadPlugins }");
if (reload?.reloadPlugins !== true) throw new Error("reloadPlugins did not return true");
const registry = await graphql("{ plugins { id name version enabled } }");
const installed = registry?.plugins?.find((item) => item.id === plugin.id);
if (!installed) throw new Error(`${plugin.id} is absent from the runtime plugin registry after reload`);

console.log(JSON.stringify({ deployed: true, reloadPlugins: true, plugin: installed, target, verifiedFiles: files }, null, 2));
