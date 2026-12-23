import type { Settings } from "@/types";

/** Qoder CLI 的版本：国际版（qoder.com）和国内版（qoder.com.cn）是同一个应用，设置里二选一。 */
export type QoderEdition = "global" | "cn";

/** 和后端 `qoder_config::edition_for` 一致：没选版本时一律默认国际版（隐私版不看界面语言，第二个参数只为兼容上游的调用）。 */
export function qoderEdition(
  settings?: Pick<Settings, "qoderEdition"> | null,
  _language?: string,
): QoderEdition {
  return settings?.qoderEdition ?? "global";
}

/** 版本对应的工具 ID（应用页的安装 / 更新 / 卸载）：国际版 qodercli，国内版 qoderclicn。 */
export function qoderToolId(edition: QoderEdition): "qoder" | "qodercn" {
  return edition === "cn" ? "qodercn" : "qoder";
}
