import { readdir, readFile, access } from "node:fs/promises";
import { join, dirname, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const required = ["index.html", "manifest.json", "animations.json", "package.json", "code/main.js", "docs/MASTER_GUIDE.md", "data/assets/asset_registry.json"];
const errors = [];
const javascriptFiles = [];
const scaffoldFiles = [];
for (const path of required) {
  try { await access(path); } catch { errors.push("Missing required path: " + path); }
}
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", ".git", ".vercel"].includes(entry.name)) continue;
      await walk(path);
    } else if (entry.name.endsWith(".json")) {
      try { JSON.parse(await readFile(path, "utf8")); }
      catch (error) { errors.push("Invalid JSON: " + path + " (" + error.message + ")"); }
    } else if (entry.name.endsWith(".js") || entry.name.endsWith(".mjs")) {
      javascriptFiles.push(path);
    }
  }
}
await walk(".");
for (const path of javascriptFiles) {
  const source = await readFile(path, "utf8");
  const syntax = spawnSync(process.execPath, ["--check", path], { encoding: "utf8" });
  if (syntax.status !== 0) errors.push("JavaScript syntax error: " + path + "\n" + (syntax.stderr || syntax.stdout));
  if (source.includes("architectural scaffold only") || source.includes("Scaffold:")) scaffoldFiles.push(path);
  const imports = source.matchAll(/(?:from\s*|import\s*)["'](\.[^"']+)["']/g);
  for (const match of imports) {
    const dependency = resolve(dirname(path), match[1]);
    try { await access(dependency); }
    catch { errors.push("Missing local import: " + path + " -> " + match[1]); }
  }
}
try {
  const registry = JSON.parse(await readFile("data/assets/asset_registry.json", "utf8"));
  const ids = new Set();
  for (const asset of registry.assets || []) {
    if (!asset.id || ids.has(asset.id)) errors.push("Missing or duplicate asset ID: " + (asset.id || "(empty)"));
    ids.add(asset.id);
    if (asset.spriteSheet && !/^(https?:|data:|\/)/i.test(asset.spriteSheet)) {
      try { await access(asset.spriteSheet.replace(/^\.\//, "")); }
      catch { errors.push("Missing sprite sheet for " + asset.id + ": " + asset.spriteSheet); }
    }
  }
  const main = await readFile("code/main.js", "utf8");
  const objectKinds = main.match(/const objectKinds=\{([\s\S]*?)\};/);
  if (objectKinds) {
    for (const match of objectKinds[1].matchAll(/asset:"([^"]+)"/g)) {
      if (!ids.has(match[1])) errors.push("Objects Manager references unregistered asset: " + match[1]);
    }
  } else errors.push("Objects Manager asset type registry was not found.");
} catch (error) {
  errors.push("Asset registry validation failed: " + error.message);
}
if (errors.length) {
  for (const error of errors) console.error("✗ " + error);
  process.exitCode = 1;
} else {
  console.log("Abraka Life validation passed: JSON, " + javascriptFiles.length + " JavaScript modules, local imports and asset IDs checked.");
  if (scaffoldFiles.length) console.warn("Architecture scaffolds still present: " + scaffoldFiles.length + " modules.");
}