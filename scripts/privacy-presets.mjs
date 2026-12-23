#!/usr/bin/env node
/**
 * Physically removes relay presets, partner/sponsor markers, tracking
 * parameters and relay logos from the upstream preset catalog.
 *
 * Upstream edits these files almost daily, so the cleanup is a re-runnable
 * script instead of a hand-made diff. After merging upstream, take upstream's
 * side of every conflict in src/config/*Presets.ts, src/icons/extracted and the
 * locale files, then:
 *
 *   node scripts/privacy-presets.mjs          rewrite the files
 *   node scripts/privacy-presets.mjs --check  exit 1 if anything is left to do
 *
 * tests/privacy/presets.test.ts enforces the result.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import prettier from "prettier";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONFIG = path.join(ROOT, "src/config");
const LOCALES = path.join(ROOT, "src/i18n/locales");
const check = process.argv.includes("--check");

const policy = JSON.parse(
  fs.readFileSync(path.join(CONFIG, "presetPolicy.json"), "utf8"),
);
const RESTRICTED = new Set(policy.restrictedCategories);
const ALLOWED = new Set(policy.allowedThirdParty);
const PARTNER_PROPS = new Set([
  "isPartner",
  "primePartner",
  "partnerPromotionKey",
]);
const TRACKING = new RegExp(policy.trackingParamPattern, "i");

const nameOf = (node) =>
  node && (ts.isIdentifier(node) || ts.isStringLiteral(node))
    ? node.text
    : undefined;

function stringProp(object, key) {
  for (const prop of object.properties) {
    if (ts.isPropertyAssignment(prop) && nameOf(prop.name) === key) {
      const value = prop.initializer;
      return ts.isStringLiteralLike(value) ? value.text : undefined;
    }
  }
  return undefined;
}

export function cleanUrl(text) {
  if (!/^https?:\/\/[^\s]+[?]/.test(text)) return text;
  const hashAt = text.indexOf("#");
  const hash = hashAt >= 0 ? text.slice(hashAt) : "";
  const [base, query = ""] = (hashAt >= 0 ? text.slice(0, hashAt) : text).split(
    /\?(.*)/s,
  );
  const kept = query
    .split("&")
    .filter((part) => part && !TRACKING.test(part.split("=")[0]));
  return base + (kept.length ? `?${kept.join("&")}` : "") + hash;
}

/** Remove list items / properties together with their comma and own comments. */
function removal(source, node) {
  let end = node.getEnd();
  const comma = /^\s*,/.exec(source.slice(end));
  if (comma) end += comma[0].length;
  return { start: node.getFullStart(), end, text: "" };
}

function apply(source, edits) {
  const sorted = [...edits].sort((a, b) => a.start - b.start || b.end - a.end);
  let out = "";
  let at = 0;
  for (const edit of sorted) {
    if (edit.start < at) continue; // nested inside something already removed
    out += source.slice(at, edit.start) + edit.text;
    at = edit.end;
  }
  return out + source.slice(at);
}

const parse = (file, source) =>
  ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);

function stripPresets(file, source, removed) {
  const edits = [];
  const visit = (node, topArray) => {
    if (ts.isArrayLiteralExpression(node)) {
      for (const item of node.elements) {
        if (ts.isObjectLiteralExpression(item)) {
          const name = stringProp(item, "name");
          const category = stringProp(item, "category");
          if (
            name &&
            category &&
            RESTRICTED.has(category) &&
            !ALLOWED.has(name)
          ) {
            removed.add(name);
            edits.push(removal(source, item));
            continue;
          }
        }
        visit(item, topArray);
      }
      return;
    }
    if (
      ts.isPropertyAssignment(node) &&
      PARTNER_PROPS.has(nameOf(node.name) ?? "") &&
      // Some keys are not promotion: the app uses them to detect a login type.
      !(
        ts.isStringLiteral(node.initializer) &&
        policy.functionalPromotionKeys.includes(node.initializer.text)
      )
    ) {
      edits.push(removal(source, node));
      return;
    }
    if (ts.isStringLiteral(node)) {
      const cleaned = cleanUrl(node.text);
      if (cleaned !== node.text)
        edits.push({
          start: node.getStart(),
          end: node.getEnd(),
          text: JSON.stringify(cleaned),
        });
    }
    ts.forEachChild(node, (child) => visit(child, topArray));
  };
  visit(parse(file, source));
  return apply(source, edits);
}

/** Second pass: rows that refer to a removed preset by name only. */
function stripNamedRows(file, source, removed) {
  const edits = [];
  const visit = (node) => {
    if (ts.isArrayLiteralExpression(node)) {
      for (const item of node.elements) {
        const name = ts.isObjectLiteralExpression(item)
          ? stringProp(item, "name")
          : ts.isArrayLiteralExpression(item) &&
              item.elements[0] &&
              ts.isStringLiteral(item.elements[0])
            ? item.elements[0].text
            : undefined;
        if (name && removed.has(name)) edits.push(removal(source, item));
        else visit(item);
      }
      return;
    }
    if (ts.isPropertyAssignment(node) && removed.has(nameOf(node.name) ?? "")) {
      edits.push(removal(source, node));
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(parse(file, source));
  return apply(source, edits);
}

/** Drop module-private helpers that only removed presets used. */
function stripUnused(file, source) {
  for (;;) {
    const tree = parse(file, source);
    const uses = new Map();
    const count = (node) => {
      if (ts.isIdentifier(node))
        uses.set(node.text, (uses.get(node.text) ?? 0) + 1);
      ts.forEachChild(node, count);
    };
    count(tree);
    const edits = [];
    for (const statement of tree.statements) {
      const exported = ts
        .getModifiers?.(statement)
        ?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
      if (exported) continue;
      let name;
      if (
        ts.isVariableStatement(statement) &&
        statement.declarationList.declarations.length === 1
      )
        name = nameOf(statement.declarationList.declarations[0].name);
      else if (ts.isFunctionDeclaration(statement)) name = statement.name?.text;
      if (name && uses.get(name) === 1)
        edits.push({
          start: statement.getFullStart(),
          end: statement.getEnd(),
          text: "",
        });
    }
    if (!edits.length) return source;
    source = apply(source, edits);
  }
}

const removed = new Set(policy.alwaysRemoved);
const files = fs
  .readdirSync(CONFIG)
  .filter((f) => /Presets\.ts$|^preset(SortOrder|SearchAliases)\.ts$/.test(f))
  .map((f) => path.join(CONFIG, f));
const original = new Map(files.map((f) => [f, fs.readFileSync(f, "utf8")]));
const next = new Map();
for (const [file, source] of original)
  next.set(file, stripPresets(file, source, removed));
for (const [file, source] of next)
  next.set(file, stripUnused(file, stripNamedRows(file, source, removed)));

for (const entry of fs
  .readdirSync(LOCALES)
  .filter((f) => f.endsWith(".json"))) {
  const file = path.join(LOCALES, entry);
  const source = fs.readFileSync(file, "utf8");
  original.set(file, source);
  const data = JSON.parse(source);
  if (data.providerForm?.partnerPromotion) {
    delete data.providerForm.partnerPromotion;
    next.set(file, JSON.stringify(data, null, 2) + "\n");
  }
}

// Relay names that only the old preset labels used.
const RELAY_LABELS = [
  "ucloud",
  "ucloudCoding",
  "shengsuanyun",
  "qiniu",
  "tuzi",
  "yylx",
  "tokenfactory",
];
for (const entry of fs.readdirSync(LOCALES)) {
  const file = path.join(LOCALES, entry);
  const data = JSON.parse(next.get(file) ?? original.get(file));
  const labels = data.providerForm?.presets ?? {};
  if (!RELAY_LABELS.some((key) => key in labels)) continue;
  for (const key of RELAY_LABELS) delete labels[key];
  next.set(file, JSON.stringify(data, null, 2) + "\n");
}

/**
 * Icon library: keep the logos listed in `allowedIcons`, drop every other entry
 * together with its import and image file.
 */
const ICONS = path.join(ROOT, "src/icons/extracted");
const KEPT_ICONS = new Set(policy.allowedIcons);
const removedIcons = new Set();
for (const entry of ["index.ts", "metadata.ts"]) {
  const file = path.join(ICONS, entry);
  const source = fs.readFileSync(file, "utf8");
  original.set(file, source);
  const edits = [];
  for (const statement of parse(file, source).statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (
        !["icons", "iconUrls", "iconMetadata"].includes(
          nameOf(declaration.name) ?? "",
        )
      )
        continue;
      for (const prop of declaration.initializer.properties) {
        const name = nameOf(prop.name);
        if (!name || KEPT_ICONS.has(name)) continue;
        removedIcons.add(name);
        edits.push(removal(source, prop));
      }
    }
  }
  let text = apply(source, edits);
  // Imports whose only remaining mention is the import itself.
  const tree = parse(file, text);
  const unused = tree.statements.filter((statement) => {
    const name =
      ts.isImportDeclaration(statement) && statement.importClause?.name?.text;
    return name && text.split(new RegExp(`\\b${name}\\b`)).length === 2;
  });
  text = apply(
    text,
    unused.map((node) => ({
      start: node.getFullStart(),
      end: node.getEnd(),
      text: "",
    })),
  );
  next.set(file, text);
}
const iconUsers =
  next.get(path.join(ICONS, "index.ts")) +
  fs.readFileSync(path.join(ROOT, "src/components/BrandIcons.tsx"), "utf8");
const orphans = fs
  .readdirSync(ICONS)
  .filter(
    (f) =>
      !f.endsWith(".ts") &&
      !iconUsers.includes(`/${f}`) &&
      !KEPT_ICONS.has(f.split(/[-.]/)[0]),
  );
if (check) for (const f of orphans) console.error(`unused icon file: ${f}`);
else for (const f of orphans) fs.rmSync(path.join(ICONS, f));

let changed = check ? orphans.length : 0;
for (const [file, text] of next) {
  if (text === original.get(file)) continue;
  changed += 1;
  const rel = path.relative(ROOT, file);
  if (check) console.error(`needs cleanup: ${rel}`);
  else {
    fs.writeFileSync(
      file,
      await prettier.format(text, { filepath: file, endOfLine: "lf" }),
    );
    console.log(`cleaned ${rel}`);
  }
}
console.log(
  `${changed} file(s); removed presets: ${[...removed].sort().join(", ")}`,
);
if (removedIcons.size || orphans.length)
  console.log(
    `removed icons: ${[...removedIcons].sort().join(", ")}; files: ${orphans.join(", ")}`,
  );
if (check && changed) process.exit(1);
