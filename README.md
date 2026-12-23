# CC Switch Privacy

English | [繁體中文](README_ZH-TW.md) | [Privacy](PRIVACY.md) | [Changelog](CHANGELOG.md)

A privacy-focused, international fork of [CC Switch](https://github.com/farion1231/cc-switch): one desktop app to manage providers, MCP servers, skills and usage for Claude Code, Codex, Gemini CLI and other AI coding tools.

This is an unofficial fork. It is not affiliated with or endorsed by the CC Switch project.

## Download

Get the zip from [Releases](https://github.com/LatentHarbor-create/cc-switch-privacy/releases). There is a portable version for 64-bit Windows 10 and 11; other systems have to [build it](#build) for now.

1. Extract the zip into a folder of its own and run `cc-switch.exe`.
2. The program is not code-signed, so Windows SmartScreen may warn on the first start. Compare the SHA-256 with the one on the release page, then choose **More info** and **Run anyway**.
3. To update, use **Settings > About > Check for updates** and replace the files with the new ones.

Settings and encrypted keys are kept in `.cc-switch-privacy` in your user folder, not next to the program.

## What is different

- No telemetry, and no connection at startup. Updates, tool versions, prices and quotas are checked only when you ask. See [PRIVACY.md](PRIVACY.md).
- The scan of local conversation logs and the record of routed requests are off until you turn them on.
- Only the widely used tools are shown at first: Claude Code, Claude Desktop, Codex, Gemini CLI, Antigravity, Grok Build and Pi. The others are on the Apps page, and are not read until you turn them on.
- No sponsored relays, affiliate links or tracking parameters. Presets cover model vendors, cloud platforms, local runtimes and a short list of large international platforms such as OpenRouter.
- Services that run in mainland China are hidden until you turn on **Settings > General > Show mainland China services**.
- Saved API keys are encrypted with a key from the system keychain, and cloud sync is always encrypted.
- 12 interface languages, chosen from the system language. Spanish, French, Brazilian Portuguese and Traditional Chinese for Hong Kong are new, and the Taiwan wording is revised.
- The local proxy is closed to other devices unless you open it.
- Its own app ID, data folder (`~/.cc-switch-privacy`) and link scheme (`ccswitchprivacy://`).

Both apps edit the same Claude Code, Codex and Gemini configuration files, and use the same default proxy port (15721). Do not run them at the same time.

## Move from the official app

Export a backup in CC Switch, then import it here under Settings. Your original data is not changed. Relays you already use are imported as ordinary providers.

## Build

Requires Node.js, pnpm, Rust and the [Tauri prerequisites](https://tauri.app/start/prerequisites/).

```sh
pnpm install
pnpm typecheck
pnpm test:unit
pnpm build
```

## Merge upstream changes

```sh
git fetch upstream --tags
git merge <tag>
# Upstream's manual, release notes and packaging files are not part of this fork.
git rm -r --ignore-unmatch docs/release-notes docs/user-manual docs/guides docs/images flatpak deplink.html session-manager.md assets
# For conflicts in src/config/*Presets.ts, src/icons/extracted and src/i18n/locales, take upstream's side.
node scripts/privacy-presets.mjs
node scripts/privacy-identity.mjs
# localeParity.test.ts lists new strings that es.json, fr.json and pt.json still need.
node scripts/backend-messages.mjs   # add missing translations to src/i18n/backendMessages*.json
node scripts/locale-zh.mjs          # Taiwan wording, and the Hong Kong files
pnpm typecheck && pnpm test:unit
```

Taking upstream's side of a locale file also drops this fork's own strings (`basedOnUpstream`, `encryptionKey*`, `languageOptionHongKongChinese`, `remoteClients*`, `secretStorage`, `showMainlandServices*`); restore them. The allowed platforms and logos are in `src/config/presetPolicy.json`. A preset for a service in mainland China needs `regionKey: "cn"` or an entry in `src/lib/mainlandServices.ts`; `tests/privacy/defaults.test.tsx` finds the ones that are missing.

## Release

Set the version in `package.json`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock` and `src-tauri/tauri.conf.json`, then start the "Release" workflow by hand. It builds the zip, checks that it starts without any connection and creates a draft release.

## License

MIT. Copyright (c) 2025 Jason Young and contributors. See [LICENSE](LICENSE).
