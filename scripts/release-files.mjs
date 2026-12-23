#!/usr/bin/env node
/**
 * Writes the two files of a release that come from CHANGELOG.md:
 *   latest.json  read by "Check for updates" (check_app_release in misc.rs).
 *                Same field names as Tauri's updater, so a later version that
 *                installs updates itself can use the same file.
 *   changes.md   the section for this version, for the release page
 *
 *   node scripts/release-files.mjs <latest.json> <changes.md>
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) =>
  fs.readFileSync(path.join(ROOT, file), "utf8").replaceAll("\r\n", "\n");

const { version } = JSON.parse(read("package.json"));
const section = read("CHANGELOG.md")
  .split(/^## /m)
  .find((part) => part.startsWith(`${version}\n`));
if (!section) throw new Error(`CHANGELOG.md has no section for ${version}`);
const changes = section.slice(version.length).trim();

const [latest, page] = process.argv.slice(2);
fs.writeFileSync(
  latest,
  JSON.stringify(
    {
      version,
      // Shown as plain text on the About page.
      notes: changes.replace(/\*\*|`/g, ""),
      pub_date: new Date().toISOString(),
    },
    null,
    2,
  ) + "\n",
);
fs.writeFileSync(page, `${changes}\n`);
