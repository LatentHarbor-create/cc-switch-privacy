import type { ProviderCategory } from "@/types";
import type { AgyPresetModel } from "./agyPresetModels";
import type { PresetFamilyFields } from "./presetFamilies";

/**
 * Gemini 预设供应商的视觉主题配置
 */
export interface GeminiPresetTheme {
  /** 图标类型：'gemini' | 'generic' */
  icon?: "gemini" | "generic";
  /** 背景色（选中状态），支持 hex 颜色 */
  backgroundColor?: string;
  /** 文字色（选中状态），支持 hex 颜色 */
  textColor?: string;
}

export interface GeminiProviderPreset extends PresetFamilyFields {
  name: string;
  nameKey?: string; // i18n key for localized display name
  websiteUrl: string;
  apiKeyUrl?: string;
  settingsConfig: object;
  baseURL?: string;
  model?: string;
  description?: string;
  category?: ProviderCategory;
  isPartner?: boolean;
  primePartner?: boolean; // 旧版的置顶合作伙伴标记；v7 起界面不再读取，新预设不写
  partnerPromotionKey?: string;
  endpointCandidates?: string[];
  /**
   * Antigravity 专用的模型表（Gemini CLI 不读），第一个是默认模型。写了以后 agy 只显示这几个，
   * 不再向上游取列表，所以只填这家公开资料里有、走 Gemini 原生协议、并且同一个 Key 分组
   * 都能用的型号（2026-12-07 逐家核对，没写出处的取自 `/api/pricing` 或模型广场）；只有一个型号或 ID 带 `google/` 前缀的不填。
   * Argon 已于 2026-12-15 停用（旧项目的请求转到 Carbon，新项目不能调用），不再填。
   * 例外：查不到公开列表的几家按维护者判断填了多数中转都有的三个，各自有注释。
   */
  agyModels?: AgyPresetModel[];
  /** 接口格式，不填是 Gemini 原生。Gemini CLI 只会发原生格式，填了 Chat 的只在 Antigravity 显示 */
  apiFormat?: "openai_chat";
  theme?: GeminiPresetTheme;
  // 图标配置
  icon?: string; // 图标名称
  iconColor?: string; // 图标颜色
}

export const geminiProviderPresets: GeminiProviderPreset[] = [
  {
    name: "Google Official",
    websiteUrl: "https://ai.google.dev/",
    apiKeyUrl: "https://aistudio.google.com/apikey",
    settingsConfig: {
      env: {},
    },
    // Gemini CLI 已于 2026-06-18 对个人账号停服，OAuth 只剩 Code Assist 企业版能用；agy 的官方登录不受影响
    description: "Google 官方 OAuth（Gemini CLI 仅限 Code Assist 企业版）",
    category: "official",
    partnerPromotionKey: "google-official",
    theme: {
      icon: "gemini",
      backgroundColor: "#4285F4",
      textColor: "#FFFFFF",
    },
    icon: "gemini",
    iconColor: "#4285F4",
  },
  {
    name: "OpenRouter",
    websiteUrl: "https://openrouter.ai",
    apiKeyUrl: "https://openrouter.ai/keys",
    settingsConfig: {
      env: {
        GOOGLE_GEMINI_BASE_URL: "https://openrouter.ai/api",
        GEMINI_MODEL: "gemini-3.8-flash",
      },
    },
    baseURL: "https://openrouter.ai/api",
    model: "gemini-3.8-flash",
    description: "OpenRouter",
    category: "aggregator",
    icon: "openrouter",
    iconColor: "#6566F1",
  },
  {
    // 后端将以 "Google " 开头的名称识别为 OAuth 登录，API Key 卡用 Gemini API。
    name: "Gemini API",
    websiteUrl: "https://ai.google.dev/gemini-api",
    apiKeyUrl: "https://aistudio.google.com/apikey",
    settingsConfig: {
      env: {
        GOOGLE_GEMINI_BASE_URL: "https://generativelanguage.googleapis.com",
        GEMINI_API_KEY: "",
        GEMINI_MODEL: "gemini-helium",
      },
    },
    baseURL: "https://generativelanguage.googleapis.com",
    model: "gemini-helium",
    // 官方模型页 2026-12-20 仍可用的三个 Gemini 4；Argon 已停用，新项目不能调用（docs/deprecations）。
    // Helium 在 Antigravity 直连下能不能调思考强度还没实测，先不列。
    agyModels: ["gemini-4-hydrogen", "gemini-4-neon", "gemini-4-carbon"],
    endpointCandidates: ["https://generativelanguage.googleapis.com"],
    description: "Gemini API",
    category: "cn_official",
    icon: "gemini",
    iconColor: "#4285F4",
  },
];
