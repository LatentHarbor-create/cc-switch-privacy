/**
 * Privacy fork: services that run in mainland China stay hidden until the user
 * turns on "Show mainland China services" (Settings > General). Nothing is
 * removed: providers and accounts that already exist keep working and stay
 * visible.
 */
import { useSyncExternalStore } from "react";

let shown = false;
const listeners = new Set<() => void>();

/** App.tsx copies the saved setting here, so components need no settings query. */
export function setMainlandServicesShown(value: boolean): void {
  if (shown === value) return;
  shown = value;
  for (const listener of listeners) listener();
}

export function useMainlandServicesShown(): boolean {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => shown,
  );
}

/** Sites of vendors, or of their mainland edition, that sell to mainland China. */
const MAINLAND_SITES = [
  "aliyun.com",
  "ant-ling.com",
  "cloud.baidu.com",
  "cloud.tencent.com",
  "kimi.com",
  "longcat.chat",
  "qianwenai.com",
  "stepfun.com",
  "streamlake.com",
  "volcengine.com",
];

/** Presets that share their site with the international edition. */
const MAINLAND_PRESETS = new Set(["Xiaomi MiMo Token Plan (China)"]);

export interface MainlandCheckPreset {
  name: string;
  regionKey?: string;
  websiteUrl?: string;
}

export function isMainlandPreset(preset: MainlandCheckPreset): boolean {
  if (preset.regionKey) return preset.regionKey === "cn";
  if (MAINLAND_PRESETS.has(preset.name)) return true;
  if (!preset.websiteUrl) return false;
  let host: string;
  try {
    host = new URL(preset.websiteUrl).hostname.toLowerCase();
  } catch {
    return false;
  }
  return (
    host.endsWith(".cn") ||
    MAINLAND_SITES.some((site) => host === site || host.endsWith(`.${site}`))
  );
}

/** Quota lookups that only exist for a mainland account. */
export const MAINLAND_CODING_PLANS: ReadonlySet<string> = new Set([
  "volcengine",
  "zhipu_team",
]);
