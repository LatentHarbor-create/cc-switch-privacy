import { execFileSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";
import catalog from "@/i18n/backendMessages.json";
import traditional from "@/i18n/backendMessages.zh-TW.json";
import hongKong from "@/i18n/backendMessages.zh-HK.json";
import {
  loadBackendMessages,
  translateBackendMessage,
} from "@/lib/backendMessage";

const en = (text: string) => translateBackendMessage(text, "en");

describe("backend messages", () => {
  it("translates whole messages, placeholders and nested causes", () => {
    expect(en("未配置供应商")).toBe("No provider is configured");
    expect(en("读取文件失败: C:/a.json")).toBe(
      "Could not read the file: C:/a.json",
    );
    expect(en("配置错误: 目录不存在: /tmp/x")).toBe(
      "Configuration error: Folder not found: /tmp/x",
    );
    expect(en("a.json 里的 env 不是对象，为避免覆盖你的配置，没有写入")).toBe(
      "env in a.json is not an object. Nothing was written, so your configuration is not overwritten",
    );
  });

  it("keeps an interface-language prefix and picks the English half of a pair", () => {
    expect(en("Save failed: 无效的保存路径: x")).toBe(
      "Save failed: Invalid save path: x",
    );
    expect(en("某个新的提示 (Something new happened.)")).toBe(
      "Something new happened.",
    );
  });

  it("leaves other text alone", () => {
    expect(en("HTTP 500")).toBe("HTTP 500");
    expect(en("我的供应商")).toBe("我的供应商");
    expect(translateBackendMessage("未配置供应商", "zh")).toBe("未配置供应商");
  });

  it("shows Traditional Chinese in Taiwan and Hong Kong wording", async () => {
    await loadBackendMessages("zh-TW");
    await loadBackendMessages("zh-HK");
    const tw = (text: string) => translateBackendMessage(text, "zh-TW");
    expect(tw("未配置供应商")).toBe("未設定供應商");
    expect(tw("网络请求失败")).toBe("網路請求失敗");
    expect(tw("读取文件失败: C:/a.json")).toBe("讀取檔案失敗: C:/a.json");
    // AppError::localized: the English half is dropped, the Chinese half converted
    expect(tw("未配置供应商 (No provider is configured)")).toBe("未設定供應商");
    expect(translateBackendMessage("网络请求失败", "zh-HK")).toBe(
      "網絡請求失敗",
    );
  });

  it.each([
    ["zh-TW", traditional],
    ["zh-HK", hongKong],
  ])("keeps every placeholder in %s", (_language, translations) => {
    for (const [source, text] of Object.entries(translations))
      expect(text.split("{}").length, source).toBe(source.split("{}").length);
  });

  it("uses only placeholders that exist and contains no Chinese", () => {
    for (const [source, english] of Object.entries(catalog)) {
      const count = source.split("{}").length - 1;
      expect(english.split("{}").length - 1, source).toBeLessThanOrEqual(count);
      for (const [, index] of english.matchAll(/\{(\d)\}/g))
        expect(Number(index), source).toBeLessThan(count);
      expect(english, source).not.toMatch(/[\u4e00-\u9fff]/);
    }
  });

  it("covers every message in the Rust sources", () => {
    const root = path.resolve(__dirname, "../..");
    execFileSync(
      process.execPath,
      [path.join(root, "scripts/backend-messages.mjs"), "--check"],
      { cwd: root, stdio: "pipe" },
    );
  });
});
