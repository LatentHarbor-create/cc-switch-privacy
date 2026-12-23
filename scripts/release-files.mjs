#!/usr/bin/env node
/**
 * Writes the two files of a release that come from CHANGELOG.md:
 *   latest.json  read by "Check for updates" (check_app_release in misc.rs) and
 *                by the updater of the installed version
 *   changes.md   the section for this version, for the release page
 *
 *   node scripts/release-files.mjs <latest.json> <changes.md> [installer.msi]
 *
 * With an installer, its signature (<installer.msi>.sig) is checked against the
 * key built into the app and added to latest.json. A release signed with
 * another key would look fine here and fail on every user's computer.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { verifySignature } from "./minisign.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) =>
  fs.readFileSync(path.join(ROOT, file), "utf8").replaceAll("\r\n", "\n");

const { version } = JSON.parse(read("package.json"));
const section = read("CHANGELOG.md")
  .split(/^## /m)
  .find((part) => part.startsWith(`${version}\n`));
if (!section) throw new Error(`CHANGELOG.md has no section for ${version}`);
const changes = section.slice(version.length).trim();

const [latest, page, installer] = process.argv.slice(2);
const release = {
  version,
  // Shown as plain text on the About page.
  notes: changes.replace(/\*\*|`/g, ""),
  pub_date: new Date().toISOString(),
};
if (installer) {
  const { pubkey, endpoints } = JSON.parse(read("src-tauri/tauri.conf.json"))
    .plugins.updater;
  const signature = fs.readFileSync(`${installer}.sig`, "utf8").trim();
  if (!verifySignature(pubkey, signature, fs.readFileSync(installer)))
    throw new Error(
      "The installer is not signed with the key built into the app",
    );
  const releases = endpoints[0].replace(
    /\/latest\/download\/latest\.json$/,
    "",
  );
  release.platforms = {
    "windows-x86_64": {
      signature,
      url: `${releases}/download/v${version}/${path.basename(installer)}`,
    },
  };
}
fs.writeFileSync(latest, JSON.stringify(release, null, 2) + "\n");
fs.writeFileSync(page, `${changes}\n`);
