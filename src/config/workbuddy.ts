import type { Settings } from "@/types";

/** WorkBuddy 的版本：国际版（WorkBuddy AI，~/.workbuddy-ai）和国内版（WorkBuddy，~/.workbuddy）是同一个应用，设置里二选一。 */
export type WorkBuddyEdition = "global" | "cn";

/** 和后端 `workbuddy_config::edition_for` 一致：没选版本时一律默认国际版（隐私版不看界面语言，第二个参数只为兼容上游的调用）。 */
export function workbuddyEdition(
  settings?: Pick<Settings, "workbuddyEdition"> | null,
  _language?: string,
): WorkBuddyEdition {
  return settings?.workbuddyEdition ?? "global";
}

/** 版本对应的应用显示名：国际版 WorkBuddy AI，国内版 WorkBuddy。 */
export function workbuddyAppName(edition: WorkBuddyEdition): string {
  return edition === "global" ? "WorkBuddy AI" : "WorkBuddy";
}

/** 版本对应的默认数据目录展示名。 */
export function workbuddyDataDirDisplay(edition: WorkBuddyEdition): string {
  return edition === "global" ? "~/.workbuddy-ai" : "~/.workbuddy";
}
