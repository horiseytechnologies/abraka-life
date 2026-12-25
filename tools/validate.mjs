import { readdir, readFile, access } from "node:fs/promises";
import { join } from "node:path";

const required = ["index.html", "manifest.json", "animations.json", "package.json", "code/main.js", "docs/MASTER_GUIDE.md"];
const errors = [];
for (const path of required) { try { await access(path); } catch { errors.push(`Missing required path: ${path}`); } }
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await walk(path);
    else if (entry.name.endsWith(".json")) { try { JSON.parse(await readFile(path, "utf8")); } catch (error) { errors.push(`Invalid JSON: ${path} (${error.message})`); } }
  }
}
await walk(".");
if (errors.length) { for (const error of errors) console.error(`✗ ${error}`); process.exitCode = 1; }
else console.log("Abraka Life structure and JSON validation passed.");
