# CC Switch Privacy

**<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ec-1f1e7.png" width="16" height="16" alt=""> English** · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ea-1f1f8.png" width="16" height="16" alt=""> Español](docs/readme/README.es.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1eb-1f1f7.png" width="16" height="16" alt=""> Français](docs/readme/README.fr.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e7-1f1f7.png" width="16" height="16" alt=""> Português (Brasil)](docs/readme/README.pt.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f7-1f1fa.png" width="16" height="16" alt=""> Русский](docs/readme/README.ru.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e9-1f1ea.png" width="16" height="16" alt=""> Deutsch](docs/readme/README.de.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ef-1f1f5.png" width="16" height="16" alt=""> 日本語](docs/readme/README.ja.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f9-1f1f7.png" width="16" height="16" alt=""> Türkçe](docs/readme/README.tr.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f0-1f1f7.png" width="16" height="16" alt=""> 한국어](docs/readme/README.ko.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f9-1f1fc.png" width="16" height="16" alt=""> 繁體中文（台灣）](README_ZH-TW.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ed-1f1f0.png" width="16" height="16" alt=""> 繁體中文（香港）](docs/readme/README.zh-HK.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e8-1f1f3.png" width="16" height="16" alt=""> 简体中文](docs/readme/README.zh.md)

One desktop app to manage providers, MCP servers, skills and usage for Claude Code, Codex, Gemini CLI and other AI coding tools. It is an unofficial fork of [CC Switch](https://github.com/farion1231/cc-switch) for people who want privacy, no advertising and an interface that works outside China.

- **Privacy.** A new installation makes no connection until you ask, saved keys are encrypted, and features that read or record more than they need are off by default.
- **No advertising.** Sponsored relays, referral links and tracking parameters are gone. You can still add any provider yourself.
- **International, without the China defaults.** Chinese cloud storage services are deleted from cloud sync, other services that run in mainland China are hidden until you switch them on, and the interface comes in twelve languages with translated error messages.

It is not affiliated with or endorsed by the CC Switch project. More: [Privacy](PRIVACY.md) · [Changelog](CHANGELOG.md) · [Security](SECURITY.md)

## Download

From [Releases](https://github.com/LatentHarbor-create/cc-switch-privacy/releases/latest), for 64-bit Windows 10 and 11. Only the Windows version has been built so far; a macOS version will follow. Until then, other systems have to [build it](#build).

- **Installer** (`.exe`): installs for your user account, without administrator rights. It can update itself. Automatic updates are off; turn them on in **Settings > About**. They download in the background and ask before installing.
- **Portable** (`.zip`): extract it into a folder of its own and run `cc-switch.exe`. To update, use **Settings > About > Check for updates** and replace the files with the new ones.

You can change from one to the other at any time; both use the same settings. Neither is code-signed, so Windows SmartScreen may warn on the first start. Compare the SHA-256 with the one on the release page, then choose **More info** and **Run anyway**. Updates are checked against this project's own signing key before they are installed.

Settings and encrypted keys are kept in `.cc-switch-privacy` in your user folder, not next to the program. Uninstalling keeps them.

## What changed, and why

Compared with CC Switch 4.0.60, the version this fork is based on. Once you sign in or turn on aggregation, the app may renew tokens or refresh model lists in the background; [PRIVACY.md](PRIVACY.md) lists every connection.

### Privacy

| Item | CC Switch 4.0.60 | CC Switch Privacy | Why |
|---|---|---|---|
| **Telemetry** | None | None | Already good; kept that way |
| **Connections at startup** | Checks for app updates; syncs model prices | None on a new installation | Opening an app should not tell anyone that you use it |
| **Saved API keys** | Plain text in the local database | AES-256-GCM, key in the system keychain | A copied file should not give away your keys |
| **Cloud sync** | Encryption optional | Encryption and HTTPS required | Keys must not reach a server in readable form |
| **Scan of local conversation logs** | On, every 10 minutes | Off | Usage statistics are optional, so reading them is too |
| **Record of routed requests** | On | Off | Keep no history that was not asked for |
| **Tool settings read at startup** | Also those of tools you do not use | Only tools you turned on (7 at first) | Read only what is needed |
| **Local proxy from other devices** | Allowed when it listens on the network | Also needs a separate switch, off by default | The proxy adds your keys to requests |

### No advertising

| Item | CC Switch 4.0.60 | CC Switch Privacy | Why |
|---|---|---|---|
| **Presets marked as partners** | 51 | 0 | Your choice of provider should not carry advertising |
| **Presets for Claude Code** | 151 | 72 | Small relays removed; model vendors, clouds and large platforms such as OpenRouter kept |
| **Preset links with referral or tracking codes** | More than 400 | 0 | Links should not report where you came from |

### International

| Item | CC Switch 4.0.60 | CC Switch Privacy | Why |
|---|---|---|---|
| **Chinese cloud storage in cloud sync** | Jianguoyun, Alibaba Cloud OSS, Tencent Cloud COS, Huawei Cloud OBS | **All four deleted.** Nextcloud, Synology, AWS S3, Cloudflare R2, MinIO and custom servers remain | Your settings and keys should not be steered to storage in China |
| **Interface languages** | 8 | 12 | Added Spanish, French, Brazilian Portuguese and Hong Kong Chinese; Taiwan wording revised |
| **Error messages from the core** | Mostly Simplified Chinese | English, or Traditional Chinese for Taiwan and Hong Kong | Errors must be readable to be useful |
| **Services in mainland China** | Listed first | Hidden behind one switch, among others: Alibaba Cloud Bailian (Qwen), StepFun, LongCat, Volcengine, Baidu Qianfan, Tencent, iFlytek, and the mainland sites of Kimi, Zhipu and MiniMax | Most users abroad cannot use them |
| **Tools shown at first** | All 19, including WorkBuddy, CodeBuddy, Qoder, Kimi Code and ZCode | 7 widely used ones; the rest are off until you turn them on | Show what most users abroad need |
| **WorkBuddy and Qoder edition** | China edition in a Chinese interface | International edition in every language | Language does not tell where you live |

This app has its own app ID, data folder (`~/.cc-switch-privacy`) and link scheme (`ccswitchprivacy://`). Both apps edit the same Claude Code, Codex and Gemini configuration files, and use the same default proxy port (15721), so do not run them at the same time.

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
# Set the new version as UPSTREAM in .github/workflows/release.yml and in the README files.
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

Add a section to `CHANGELOG.md` and set the version in `package.json`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock` and `src-tauri/tauri.conf.json`, then start the "Release" workflow by hand. It builds the installer and the zip, checks that the app starts without any connection and that the installer works, signs the installer for the updater and creates a draft release. Run "Installer and update test" first when the installer or the updater changed; it lets an installed test version update itself.

The updater key is in the repository secrets `TAURI_SIGNING_PRIVATE_KEY` and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`. Installed copies accept only updates signed with it, so keep a backup outside GitHub.

## License

MIT. Copyright (c) 2025 Jason Young and contributors. See [LICENSE](LICENSE).
