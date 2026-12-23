#!/usr/bin/env node
/**
 * Lists the Chinese text templates in the Rust sources that can reach the
 * interface, so src/i18n/backendMessages.json (English) and
 * backendMessages.zh-TW.json (Traditional Chinese) can translate them.
 * scripts/locale-zh.mjs derives the Hong Kong file from the Taiwan one.
 *
 *   node scripts/backend-messages.mjs           print templates without a translation
 *   node scripts/backend-messages.mjs --check   exit 1 if there are any
 *   node scripts/backend-messages.mjs --prune   drop translations no longer used
 *
 * Skipped: comments, log lines, tests, tray menus, and for English the text that
 * already has an English version next to it (AppError::localized).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(ROOT, "src-tauri/src");
const CATALOGS = [
  { file: "src/i18n/backendMessages.json", localized: false },
  { file: "src/i18n/backendMessages.zh-TW.json", localized: true },
];
const CJK = /[\u4e00-\u9fff]/;
// Files whose Chinese text is not an error message shown in the interface.
const SKIP =
  /(^|\/)tests?(\/|\.rs$|_)|_tests?\.rs$|test_support|^tray|privacy_filter|providers_seed|init_status|codex_client_catalog/;
const TOKEN =
  /\/\/[^\n]*|\/\*[\s\S]*?\*\/|\bb?r(#+)"[\s\S]*?"\1|\bb?r"[^"]*"|"(?:[^"\\]|\\[\s\S])*"|'(?:\\(?:x[0-9a-fA-F]{2}|u\{[^}]*\}|.)|[^\\'])'/g;

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (entry.name.endsWith(".rs")) yield full;
  }
}

/** `{name}`, `{0:?}`, `{}` all become `{}`: only the position matters. */
export const normalize = (text) =>
  text
    .replace(/\\\n\s*/g, "")
    .replace(/\\n/g, "\n")
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, "\\")
    .replace(/\{\{/g, "\u0001")
    .replace(/\}\}/g, "\u0002")
    .replace(/\{[^{}]*\}/g, "{}")
    .replaceAll("\u0001", "{")
    .replaceAll("\u0002", "}");

export function collect({ localized }) {
  const found = new Map();
  for (const file of walk(SOURCE)) {
    const rel = path.relative(SOURCE, file).replaceAll("\\", "/");
    if (SKIP.test(rel)) continue;
    let source = fs.readFileSync(file, "utf8").replaceAll("\r\n", "\n");
    const tests = source.search(
      /#\[cfg\(test\)\]\s*(?:#\[[^\]]*\]\s*)*(?:pub(?:\([a-z]+\))? )?mod \w+ \{/,
    );
    if (tests >= 0) source = source.slice(0, tests);
    for (const match of source.matchAll(TOKEN)) {
      const token = match[0];
      if (!token.includes('"') || token[0] === "/" || !CJK.test(token))
        continue;
      const before = source.slice(Math.max(0, match.index - 400), match.index);
      const statement = before.slice(
        Math.max(
          before.lastIndexOf(";"),
          before.lastIndexOf("{\n"),
          before.lastIndexOf("}\n"),
          before.lastIndexOf("=> "),
        ) + 1,
      );
      if (/\blog::\w+!\(|\bexpect\(\s*$|\bassert\w*!\(/.test(statement))
        continue;
      const call = before.lastIndexOf("localized(");
      if (
        !localized &&
        call >= 0 &&
        !/\)\)?[;,]\n|\n\s*\}/.test(before.slice(call))
      )
        continue;
      const text = normalize(token.replace(/^b?r?#*"/, "").replace(/"#*$/, ""));
      if (!found.has(text)) found.set(text, rel);
    }
  }
  return found;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let failed = false;
  for (const { file, localized } of CATALOGS) {
    const target = path.join(ROOT, file);
    const catalog = fs.existsSync(target)
      ? JSON.parse(fs.readFileSync(target, "utf8"))
      : {};
    const found = collect({ localized });
    if (process.argv.includes("--prune")) {
      const kept = Object.entries(catalog).filter(([key]) => found.has(key));
      fs.writeFileSync(
        target,
        JSON.stringify(Object.fromEntries(kept), null, 2) + "\n",
      );
    }
    const missing = [...found].filter(([text]) => !(text in catalog));
    for (const [text, source] of missing)
      console.log(`${source}\t${JSON.stringify(text)}`);
    console.error(
      `${file}: ${found.size} templates, ${missing.length} without translation`,
    );
    failed ||= missing.length > 0;
  }
  if (process.argv.includes("--check") && failed) process.exit(1);
}
