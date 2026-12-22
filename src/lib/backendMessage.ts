import i18next from "i18next";
import catalog from "@/i18n/backendMessages.json";

/**
 * The backend, inherited from upstream, writes its error messages in Chinese.
 * They are translated here, where they are shown, instead of in the Rust code:
 * several places match the original text, and upstream merges stay simple.
 * scripts/backend-messages.mjs lists templates that still need a translation.
 */
const CJK = /[\u4e00-\u9fff]/;
const MAX_DEPTH = 4;

interface Template {
  pattern: RegExp;
  english: string;
}

let templates: Template[] | undefined;

function getTemplates(): Template[] {
  templates ??= Object.entries(catalog)
    .filter(([source]) => source.includes("{}"))
    // The most specific template first: "{}失败: {}" must not win over a longer one.
    .sort(
      ([a], [b]) =>
        b.replace(/\{\}/g, "").length - a.replace(/\{\}/g, "").length,
    )
    .map(([source, english]) => ({
      pattern: new RegExp(
        `^${source
          .split("{}")
          .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
          .join("([\\s\\S]*?)")}$`,
      ),
      english,
    }));
  return templates;
}

function translate(text: string, depth: number): string {
  if (depth > MAX_DEPTH || !CJK.test(text)) return text;
  const exact = (catalog as Record<string, string>)[text];
  if (exact !== undefined) return exact;

  for (const { pattern, english } of getTemplates()) {
    const match = pattern.exec(text);
    if (!match) continue;
    const values = match.slice(1).map((value) => translate(value, depth + 1));
    let next = 0;
    return english.replace(
      /\{(\d*)\}/g,
      (_, index: string) => values[index ? Number(index) : next++] ?? "",
    );
  }

  // AppError::localized is shown as "Chinese (English)".
  const pair = /^([\s\S]*?) \(([^\u4e00-\u9fff]+)\)$/.exec(text);
  if (pair && CJK.test(pair[1])) return pair[2];

  // An already translated prefix, e.g. "Save failed: <backend message>".
  const colon = text.lastIndexOf(": ", text.search(CJK));
  if (colon >= 0) {
    const rest = text.slice(colon + 2);
    return text.slice(0, colon + 2) + translate(rest, depth + 1);
  }
  return text;
}

export function translateBackendMessage(
  text: string,
  language: string | undefined = i18next.language,
): string {
  if (!language || language.startsWith("zh")) return text;
  return translate(text, 0);
}
