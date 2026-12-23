#!/usr/bin/env node
/**
 * Gives this fork its own name, data folder and URL scheme, so it can be
 * installed next to the official CC Switch without sharing data with it.
 * Re-runnable after merging upstream; `--check` exits 1 if anything is left.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const check = process.argv.includes("--check");
const ROOTS = [
  "src",
  "tests",
  "src-tauri/src",
  "src-tauri/tests",
  "src-tauri/Info.plist",
  "src-tauri/tauri.windows.conf.json",
];
const EXTENSIONS = /\.(ts|tsx|json|html|rs|plist)$/;
// Upstream's own release history, and tests that inspect this fork's rules.
const SKIP = [
  /^src\/config\/privacy\.ts$/,
  /^src\/whats-new\//,
  /^tests\/privacy\//,
  /^tests\/config\/readme/,
];

const RULES = [
  // ~/.cc-switch, but not temp-file prefixes such as .cc-switch-backup-, nor the
  // Codex provider table [model_providers.cc-switch], whose id must not change.
  [/(?<!\w)\.cc-switch(?![-\w])/g, ".cc-switch-privacy"],
  [/\bccswitch:\/\//g, "ccswitchprivacy://"],
  // The SQL export header stays as it is: it is a file format marker, and
  // keeping it lets users import a backup made by the official app.
  [/CC Switch(?! (?:Privacy|SQLite))/g, "CC Switch Privacy"],
];

function* walk(target) {
  if (fs.statSync(target).isFile()) return yield target;
  for (const entry of fs.readdirSync(target))
    yield* walk(path.join(target, entry));
}

let changed = 0;
for (const root of ROOTS) {
  for (const file of walk(path.join(ROOT, root))) {
    const rel = path.relative(ROOT, file).replaceAll("\\", "/");
    if (!EXTENSIONS.test(rel) || SKIP.some((rule) => rule.test(rel))) continue;
    const before = fs.readFileSync(file, "utf8");
    const after = RULES.reduce(
      (text, [from, to]) => text.replace(from, to),
      before,
    );
    if (after === before) continue;
    changed += 1;
    if (check) console.error(`needs renaming: ${rel}`);
    else fs.writeFileSync(file, after);
  }
}
console.log(`${changed} file(s)`);
if (check && changed) process.exit(1);
