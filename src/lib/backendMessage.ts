import i18next from "i18next";
import catalog from "@/i18n/backendMessages.json";

/**
 * The backend, inherited from upstream, writes its error messages in Simplified
 * Chinese. They are translated here, where they are shown, instead of in the
 * Rust code: several places match the original text, and upstream merges stay
 * simple. English is built in; the Traditional Chinese files are loaded with
 * their interface language (see i18n/index.ts).
 * scripts/backend-messages.mjs lists templates that still need a translation.
 */
const CJK = /[\u4e00-\u9fff]/;
const MAX_DEPTH = 4;

interface Template {
  pattern: RegExp;
  translation: string;
}

interface Catalog {
  exact: Record<string, string>;
  /** Built on first use. */
  templates?: Template[];
}

const TRADITIONAL_LOADERS: Record<
  string,
  () => Promise<{ default: Record<string, string> }>
> = {
  "zh-TW": () => import("@/i18n/backendMessages.zh-TW.json"),
  "zh-HK": () => import("@/i18n/backendMessages.zh-HK.json"),
};

const english: Catalog = { exact: catalog };
const traditional = new Map<string, Catalog>();

export async function loadBackendMessages(language: string): Promise<void> {
  const load = TRADITIONAL_LOADERS[language];
  if (!load || traditional.has(language)) return;
  traditional.set(language, { exact: (await load()).default });
}

function getTemplates(source: Catalog): Template[] {
  source.templates ??= Object.entries(source.exact)
    .filter(([source]) => source.includes("{}"))
    // The most specific template first: "{}失败: {}" must not win over a longer one.
    .sort(
      ([a], [b]) =>
        b.replace(/\{\}/g, "").length - a.replace(/\{\}/g, "").length,
    )
    .map(([text, translation]) => ({
      pattern: new RegExp(
        `^${text
          .split("{}")
          .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
          .join("([\\s\\S]*?)")}$`,
      ),
      translation,
    }));
  return source.templates;
}

function translate(source: Catalog, text: string, depth: number): string {
  if (depth > MAX_DEPTH || !CJK.test(text)) return text;
  const exact = source.exact[text];
  if (exact !== undefined) return exact;

  for (const { pattern, translation } of getTemplates(source)) {
    const match = pattern.exec(text);
    if (!match) continue;
    const values = match
      .slice(1)
      .map((value) => translate(source, value, depth + 1));
    let next = 0;
    return translation.replace(
      /\{(\d*)\}/g,
      (_, index: string) => values[index ? Number(index) : next++] ?? "",
    );
  }

  // AppError::localized is shown as "Chinese (English)".
  const pair = /^([\s\S]*?) \(([^\u4e00-\u9fff]+)\)$/.exec(text);
  if (pair && CJK.test(pair[1]))
    return source === english ? pair[2] : translate(source, pair[1], depth + 1);

  // An already translated prefix, e.g. "Save failed: <backend message>".
  const colon = text.lastIndexOf(": ", text.search(CJK));
  if (colon >= 0) {
    const rest = text.slice(colon + 2);
    return text.slice(0, colon + 2) + translate(source, rest, depth + 1);
  }
  return text;
}

export function translateBackendMessage(
  text: string,
  language: string | undefined = i18next.language,
): string {
  if (!language) return text;
  // Simplified Chinese is the original; a Traditional file may still be loading.
  const source = language.startsWith("zh")
    ? traditional.get(language)
    : english;
  return source ? translate(source, text, 0) : text;
}
