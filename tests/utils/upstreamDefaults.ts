import { APP_IDS } from "@/config/appSpecs";
import type { Settings, VisibleApps } from "@/types";

/**
 * Upstream shows every app and starts with the China editions in a Chinese
 * interface. Its tests rely on that; this fork's own defaults are covered by
 * tests/privacy/defaults.test.tsx.
 */
export const ALL_APPS_VISIBLE = Object.fromEntries(
  APP_IDS.map((app) => [app, true]),
) as VisibleApps;

export const UPSTREAM_DEFAULTS = {
  visibleApps: ALL_APPS_VISIBLE,
  qoderEdition: "cn",
  workbuddyEdition: "cn",
} satisfies Partial<Settings>;
