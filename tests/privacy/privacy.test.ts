import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import policy from "@/config/presetPolicy.json";
import { verifySignature } from "../../scripts/minisign.mjs";
import { providerPresets } from "@/config/claudeProviderPresets";
import { claudeDesktopProviderPresets } from "@/config/claudeDesktopProviderPresets";
import { codebuddyProviderPresets } from "@/config/codebuddyProviderPresets";
import { codexProviderPresets } from "@/config/codexProviderPresets";
import { copilotProviderPresets } from "@/config/copilotProviderPresets";
import { dshProviderPresets } from "@/config/dshProviderPresets";
import { geminiProviderPresets } from "@/config/geminiProviderPresets";
import { grokBuildProviderPresets } from "@/config/grokBuildProviderPresets";
import { hermesProviderPresets } from "@/config/hermesProviderPresets";
import { kimiProviderPresets } from "@/config/kimiProviderPresets";
import { mcodeProviderPresets } from "@/config/mcodeProviderPresets";
import { ompProviderPresets } from "@/config/ompProviderPresets";
import { openclawProviderPresets } from "@/config/openclawProviderPresets";
import { opencodeProviderPresets } from "@/config/opencodeProviderPresets";
import { piProviderPresets } from "@/config/piProviderPresets";
import { qoderProviderPresets } from "@/config/qoderProviderPresets";
import { workbuddyProviderPresets } from "@/config/workbuddyProviderPresets";
import { zcodeProviderPresets } from "@/config/zcodeProviderPresets";

const ROOT = path.resolve(__dirname, "../..");
const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");

interface AnyPreset {
  name: string;
  category?: string;
  isPartner?: boolean;
  primePartner?: boolean;
  partnerPromotionKey?: string;
}
const catalogs: Record<string, readonly AnyPreset[]> = {
  claude: providerPresets,
  claudeDesktop: claudeDesktopProviderPresets,
  codebuddy: codebuddyProviderPresets,
  codex: codexProviderPresets,
  copilot: copilotProviderPresets,
  dsh: dshProviderPresets,
  gemini: geminiProviderPresets,
  grok: grokBuildProviderPresets,
  hermes: hermesProviderPresets,
  kimi: kimiProviderPresets,
  mcode: mcodeProviderPresets,
  omp: ompProviderPresets,
  openclaw: openclawProviderPresets,
  opencode: opencodeProviderPresets,
  pi: piProviderPresets,
  qoder: qoderProviderPresets,
  workbuddy: workbuddyProviderPresets,
  zcode: zcodeProviderPresets,
};

describe("preset policy", () => {
  it.each(Object.entries(catalogs))(
    "%s has only allowed third parties and no sponsor marks",
    (_app, presets) => {
      expect(presets.length).toBeGreaterThan(0);
      for (const preset of presets) {
        if (policy.restrictedCategories.includes(preset.category ?? ""))
          expect(policy.allowedThirdParty).toContain(preset.name);
        expect(preset.isPartner, preset.name).toBeFalsy();
        expect(preset.primePartner, preset.name).toBeFalsy();
        if (preset.partnerPromotionKey)
          expect(policy.functionalPromotionKeys).toContain(
            preset.partnerPromotionKey,
          );
      }
    },
  );

  it("keeps the key that marks the official Google login", () => {
    expect(
      geminiProviderPresets.find((preset) => preset.name === "Google Official")
        ?.partnerPromotionKey,
    ).toBe("google-official");
  });

  it("carries no tracking parameters in any preset file", () => {
    const tracking = new RegExp(policy.trackingParamPattern, "i");
    for (const file of readdirSync(path.join(ROOT, "src/config"))) {
      if (!/Presets\.ts$/.test(file)) continue;
      for (const [, url] of read(`src/config/${file}`).matchAll(
        /"(https?:\/\/[^"\s]*\?[^"\s]*)"/g,
      )) {
        const query = url.split("?")[1].split("#")[0];
        for (const part of query.split("&"))
          expect(tracking.test(part.split("=")[0]), `${file}: ${url}`).toBe(
            false,
          );
      }
    }
  });
});

describe("cleanup scripts leave nothing to do", () => {
  it.each(["privacy-presets.mjs", "privacy-identity.mjs", "locale-zh.mjs"])(
    "%s",
    (script) => {
      execFileSync(
        process.execPath,
        [path.join(ROOT, "scripts", script), "--check"],
        { cwd: ROOT, stdio: "pipe" },
      );
    },
  );
});

describe("release", () => {
  const { version } = JSON.parse(read("package.json"));

  it("uses one version everywhere", () => {
    expect(JSON.parse(read("src-tauri/tauri.conf.json")).version).toBe(version);
    expect(read("src-tauri/Cargo.toml")).toMatch(
      new RegExp(`^version = "${version}"`, "m"),
    );
    expect(read("src-tauri/Cargo.lock").replace(/\r\n/g, "\n")).toContain(
      `name = "cc-switch"\nversion = "${version}"`,
    );
  });

  it("describes this version in the file the update check reads", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "release-files-"));
    try {
      const latest = path.join(dir, "latest.json");
      execFileSync(process.execPath, [
        path.join(ROOT, "scripts/release-files.mjs"),
        latest,
        path.join(dir, "changes.md"),
      ]);
      const file = JSON.parse(readFileSync(latest, "utf8"));
      expect(file.version).toBe(version);
      expect(file.notes).toMatch(/\w/);
      expect(file.notes).not.toContain("## ");
      expect(Date.parse(file.pub_date)).not.toBeNaN();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("update signature", () => {
  // Made with `tauri signer`: a throwaway key and a signature of "hello".
  const { pubkey, signature } = JSON.parse(
    read("tests/fixtures/update-signature.json"),
  );

  it("accepts only the signed file", () => {
    expect(verifySignature(pubkey, signature, Buffer.from("hello"))).toBe(true);
    expect(verifySignature(pubkey, signature, Buffer.from("hellO"))).toBe(
      false,
    );
  });

  it("does not accept another key", () => {
    const own = JSON.parse(read("src-tauri/tauri.conf.json")).plugins.updater;
    expect(verifySignature(own.pubkey, signature, Buffer.from("hello"))).toBe(
      false,
    );
  });
});

describe("network surface", () => {
  const tauri = JSON.parse(read("src-tauri/tauri.conf.json"));

  it("cannot be replaced by an upstream update", () => {
    expect(tauri.identifier).not.toBe("com.ccswitch.desktop");
    expect(tauri.plugins.updater.endpoints).toEqual([
      "https://github.com/LatentHarbor-create/cc-switch-privacy/releases/latest/download/latest.json",
    ]);
    expect(tauri.plugins.updater.pubkey).toMatch(/^[A-Za-z0-9+/]{100,}=*$/);
    // Upstream's key ID.
    expect(atob(tauri.plugins.updater.pubkey)).not.toContain(
      "C8028C9A573928E3",
    );
  });

  // Both programs can be installed side by side, and the installer closes and
  // replaces the running program by its file name.
  it("does not share a program name with the official app", () => {
    expect(tauri.mainBinaryName).toBe("cc-switch-privacy");
    const hooks = read("src-tauri/nsis/hooks.nsh");
    expect(hooks).toContain('!define OUR_EXE "cc-switch-privacy.exe"');
    // The hooks look for the old installation and the startup entry by these names.
    expect(tauri.productName).toBe("CC Switch Privacy");
    expect(tauri.bundle.publisher).toBe("CC Switch Privacy");
    expect(hooks).toContain('!define OUR_NAME "CC Switch Privacy"');
    expect(read("src-tauri/src/auto_launch.rs")).toContain(
      'const APP_NAME: &str = "CC Switch Privacy";',
    );
  });

  it("has an installer with complete texts in every language", () => {
    const { languages, customLanguageFiles } = tauri.bundle.windows.nsis;
    // The first is used when none matches; Windows for Hong Kong takes the first Chinese.
    expect(languages[0]).toBe("English");
    expect(languages.indexOf("TradChinese")).toBeLessThan(
      languages.indexOf("SimpChinese"),
    );
    expect(Object.keys(customLanguageFiles)).toEqual(languages);
    const names = (language: string) =>
      [
        ...read(`src-tauri/${customLanguageFiles[language]}`).matchAll(
          /^LangString (\w+) \$\{LANG_(\w+)\} "[^"]+"$/gm,
        ),
      ].map(([, name, id]) => {
        expect(id).toBe(language.toUpperCase());
        return name;
      });
    const expected = names("English").sort();
    expect(expected).toHaveLength(27);
    for (const language of languages)
      expect(names(language).sort(), language).toEqual(expected);
  });

  it("keeps the renderer from contacting any remote host", () => {
    const csp: string = tauri.app.security.csp;
    for (const directive of ["img-src", "connect-src"]) {
      const sources = csp
        .split(";")
        .map((part) => part.trim().split(/\s+/))
        .find(([name]) => name === directive)!
        .slice(1);
      for (const source of sources)
        expect(source).toMatch(
          /^('self'|data:|blob:|ipc:|http:\/\/ipc\.localhost)$/,
        );
    }
  });

  // WebView2 contacts Microsoft on its own unless it cannot look up any host.
  it("keeps the WebView2 runtime from looking up remote hosts", () => {
    const [main] = JSON.parse(read("src-tauri/tauri.windows.conf.json")).app
      .windows;
    expect(main.additionalBrowserArgs).toContain(
      '--host-resolver-rules="MAP * ^NOTFOUND, EXCLUDE localhost, EXCLUDE *.localhost"',
    );
    // Setting any argument drops the defaults that turn off SmartScreen lookups.
    expect(main.additionalBrowserArgs).toContain("msSmartScreenProtection");
    // WebView2 refuses windows whose arguments differ from the main window's.
    expect(read("src-tauri/src/tray_panel.rs")).toContain(
      "builder.additional_browser_args(args)",
    );
  });

  it("gives the windows only the permissions they use", () => {
    const main = JSON.parse(read("src-tauri/capabilities/default.json"));
    for (const permission of main.permissions)
      expect(permission).not.toMatch(
        /^(core:default|updater|opener|fs|shell|http|dialog:default)/,
      );
    const tray = JSON.parse(read("src-tauri/capabilities/tray-panel.json"));
    expect(tray.permissions).toEqual(["core:event:default"]);
  });

  it("does not depend on a telemetry package", () => {
    const manifests = read("package.json") + read("src-tauri/Cargo.toml");
    expect(manifests).not.toMatch(
      /sentry|posthog|amplitude|mixpanel|aptabase|umami|matomo|bugsnag|opentelemetry|google-analytics/i,
    );
  });
});
