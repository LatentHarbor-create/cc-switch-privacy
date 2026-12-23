import { describe, expect, it } from "vitest";
import {
  workbuddyAppName,
  workbuddyDataDirDisplay,
  workbuddyEdition,
} from "@/config/workbuddy";

describe("WorkBuddy edition selection", () => {
  it.each(["zh", "zh-CN", "zh-TW", "zh-HK", "en", "ja"])(
    "defaults %s to international",
    (language) => {
      expect(workbuddyEdition(undefined, language)).toBe("global");
      expect(workbuddyEdition({}, language)).toBe("global");
    },
  );

  it("keeps a manual choice", () => {
    expect(workbuddyEdition({ workbuddyEdition: "global" }, "zh")).toBe(
      "global",
    );
    expect(workbuddyEdition({ workbuddyEdition: "cn" }, "en")).toBe("cn");
  });

  it("maps each edition to its display name and data dir", () => {
    expect(workbuddyAppName("cn")).toBe("WorkBuddy");
    expect(workbuddyAppName("global")).toBe("WorkBuddy AI");
    expect(workbuddyDataDirDisplay("cn")).toBe("~/.workbuddy");
    expect(workbuddyDataDirDisplay("global")).toBe("~/.workbuddy-ai");
  });
});
