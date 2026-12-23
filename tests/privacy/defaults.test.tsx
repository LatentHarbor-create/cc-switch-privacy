import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { APP_IDS } from "@/config/appSpecs";
import { DEFAULT_VISIBLE_APPS } from "@/config/appConfig";
import { providerPresets } from "@/config/claudeProviderPresets";
import { codexProviderPresets } from "@/config/codexProviderPresets";
import { zcodeProviderPresets } from "@/config/zcodeProviderPresets";
import { CODING_PLAN_PROVIDERS } from "@/config/codingPlanProviders";
import { BALANCE_PROVIDERS } from "@/config/balanceProviders";
import { ProviderPresetSelector } from "@/components/providers/forms/ProviderPresetSelector";
import { LANGUAGES, languageFromLocale } from "@/i18n/languages";
import { settingsApi } from "@/lib/api/settings";
import {
  isMainlandPreset,
  setMainlandServicesShown,
} from "@/lib/mainlandServices";
import { allowOnlineToolChecks } from "@/lib/toolOnlineChecks";

const invoke = vi.hoisted(() => vi.fn());
vi.mock("@tauri-apps/api/core", async (load) => ({
  ...(await load<typeof import("@tauri-apps/api/core")>()),
  invoke,
}));

describe("apps shown on a new installation", () => {
  it("are the widely used international tools", () => {
    expect(APP_IDS.filter((app) => DEFAULT_VISIBLE_APPS[app]).sort()).toEqual([
      "agy",
      "claude",
      "claude-desktop",
      "codex",
      "gemini",
      "grokbuild",
      "pi",
    ]);
  });
});

describe("mainland China services", () => {
  const names = (presets: readonly { name: string }[]) =>
    presets.filter((preset) => !isMainlandPreset(preset)).map((p) => p.name);

  it("are recognised by region, site or name", () => {
    const shown = names([...providerPresets, ...codexProviderPresets]);
    for (const name of [
      "DeepSeek",
      "Kimi Global",
      "Zhipu GLM en",
      "MiniMax en",
      "QwenCloud",
      "BytePlus",
      "Xiaomi MiMo",
      "OpenRouter",
      "OpenAI API",
    ])
      expect(shown).toContain(name);
    for (const name of [
      "Kimi",
      "Zhipu GLM",
      "MiniMax",
      "Volcengine Doubao",
      "Baidu Qianfan Coding Plan",
      "Tencent Token Plan",
      "Astron MaaS",
      "Longcat",
      "BaiLing",
      "Xiaomi MiMo Token Plan (China)",
    ])
      expect(shown).not.toContain(name);
    expect(names(zcodeProviderPresets)).not.toContain("Qwen");
  });

  it("covers every preset that points at a mainland host", () => {
    const mainland =
      /https:\/\/[^"/]*(\.cn\b|cn-(beijing|hangzhou|huabei)|volces\.com|baidubce\.com|tencentmaas\.com)/;
    for (const preset of [...providerPresets, ...codexProviderPresets])
      if (mainland.test(JSON.stringify(preset)))
        expect(isMainlandPreset(preset), preset.name).toBe(true);
  });

  it("stay out of the provider list until they are switched on", () => {
    const entries = providerPresets.map((preset, index) => ({
      id: `claude-${index}`,
      preset,
    }));
    const search = (text: string) =>
      fireEvent.change(screen.getByRole("textbox"), {
        target: { value: text },
      });
    setMainlandServicesShown(false);
    const { unmount } = render(
      <ProviderPresetSelector
        selectedPresetId={null}
        presetEntries={entries}
        onPresetChange={() => undefined}
      />,
    );
    search("Longcat");
    expect(screen.queryAllByText("Longcat")).toHaveLength(0);
    search("OpenRouter");
    expect(screen.getAllByText("OpenRouter").length).toBeGreaterThan(0);
    unmount();

    setMainlandServicesShown(true);
    render(
      <ProviderPresetSelector
        selectedPresetId={null}
        presetEntries={entries}
        onPresetChange={() => undefined}
      />,
    );
    search("Longcat");
    expect(screen.getAllByText("Longcat").length).toBeGreaterThan(0);
  });
});

describe("usage lookups", () => {
  it("know no relay sites", () => {
    expect(CODING_PLAN_PROVIDERS.map((provider) => provider.id)).toEqual([
      "kimi",
      "zhipu",
      "zhipu_team",
      "minimax",
      "volcengine",
      "opencode_go",
      "ollama_cloud",
      "mimo",
    ]);
    expect(BALANCE_PROVIDERS.map((provider) => provider.id)).toEqual([
      "deepseek",
      "stepfun",
      "siliconflow",
      "openrouter",
      "novita",
      "mimo",
    ]);
  });
});

describe("interface languages", () => {
  it("start with English and end with the Chinese variants", () => {
    const ids = LANGUAGES.map((language) => language.id);
    expect(ids[0]).toBe("en");
    expect(ids.slice(-3)).toEqual(["zh-TW", "zh-HK", "zh"]);
  });

  it("follow the system, with Hong Kong and Macau apart from Taiwan", () => {
    expect(languageFromLocale("zh-Hant-TW")).toBe("zh-TW");
    expect(languageFromLocale("zh-HK")).toBe("zh-HK");
    expect(languageFromLocale("zh-Hant-MO")).toBe("zh-HK");
    expect(languageFromLocale("zh-SG")).toBe("zh");
    expect(languageFromLocale("it-IT")).toBe("en");
  });
});

describe("Apps page", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    invoke.mockReset();
  });
  afterEach(() => vi.useRealTimers());

  const tool = (latest: string | null, version = "1.0.0") => [
    {
      name: "codex",
      version,
      latest_version: latest,
      update_blocked_by_node: null,
    },
  ];

  it("asks release servers only after the user checks for updates", async () => {
    invoke.mockResolvedValue(tool(null));
    await settingsApi.getToolVersions(["codex"]);
    expect(invoke).toHaveBeenLastCalledWith(
      "get_tool_versions",
      expect.objectContaining({ checkLatest: false }),
    );
    invoke.mockResolvedValue([]);
    await settingsApi.getToolInstallationUpdates("codex", undefined, true);
    expect(invoke).toHaveBeenLastCalledWith(
      "get_tool_installation_updates",
      expect.objectContaining({ includeLatest: false }),
    );

    allowOnlineToolChecks();
    invoke.mockResolvedValue(tool("1.1.0"));
    await settingsApi.getToolVersions(["codex"]);
    expect(invoke).toHaveBeenLastCalledWith(
      "get_tool_versions",
      expect.objectContaining({ checkLatest: true }),
    );

    // Later refreshes are local again and keep what the check found.
    vi.advanceTimersByTime(11 * 60 * 1000);
    invoke.mockResolvedValue(tool(null));
    const [later] = await settingsApi.getToolVersions(["codex"]);
    expect(invoke).toHaveBeenLastCalledWith(
      "get_tool_versions",
      expect.objectContaining({ checkLatest: false }),
    );
    expect(later.latest_version).toBe("1.1.0");
  });
});
