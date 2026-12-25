One desktop app to manage providers, MCP servers, skills and usage for Claude Code, Codex, Gemini CLI and other AI coding tools. It is an unofficial fork of [CC Switch](https://github.com/farion1231/cc-switch) for people who want privacy, no advertising and an interface that works outside China.

[English](https://github.com/LatentHarbor-create/cc-switch-privacy/blob/main/README.md) · [Español](https://github.com/LatentHarbor-create/cc-switch-privacy/blob/main/docs/readme/README.es.md) · [Français](https://github.com/LatentHarbor-create/cc-switch-privacy/blob/main/docs/readme/README.fr.md) · [Português (Brasil)](https://github.com/LatentHarbor-create/cc-switch-privacy/blob/main/docs/readme/README.pt.md) · [Русский](https://github.com/LatentHarbor-create/cc-switch-privacy/blob/main/docs/readme/README.ru.md) · [Deutsch](https://github.com/LatentHarbor-create/cc-switch-privacy/blob/main/docs/readme/README.de.md) · [日本語](https://github.com/LatentHarbor-create/cc-switch-privacy/blob/main/docs/readme/README.ja.md) · [Türkçe](https://github.com/LatentHarbor-create/cc-switch-privacy/blob/main/docs/readme/README.tr.md) · [한국어](https://github.com/LatentHarbor-create/cc-switch-privacy/blob/main/docs/readme/README.ko.md) · [繁體中文（台灣）](https://github.com/LatentHarbor-create/cc-switch-privacy/blob/main/README_ZH-TW.md) · [繁體中文（香港）](https://github.com/LatentHarbor-create/cc-switch-privacy/blob/main/docs/readme/README.zh-HK.md) · [简体中文](https://github.com/LatentHarbor-create/cc-switch-privacy/blob/main/docs/readme/README.zh.md)

- **Privacy.** A new installation makes no connection until you ask, saved keys are encrypted, and features that read or record more than they need are off by default.
- **No advertising.** Sponsored relays, referral links and tracking parameters are gone. You can still add any provider yourself.
- **International, without the China defaults.** Chinese cloud storage services are deleted from cloud sync, other services that run in mainland China are hidden until you switch them on, and the interface comes in twelve languages with translated error messages.

[Full comparison with CC Switch 4.0.60](https://github.com/LatentHarbor-create/cc-switch-privacy/blob/main/README.md#what-changed-and-why)

## Download

For 64-bit Windows 10 and 11. Only the Windows version has been built so far; a macOS version will follow.

- **Installer** (`.exe`): installs for your user account, without administrator rights. It can update itself: automatic updates are off until you turn them on in **Settings > About**, and it asks before installing.
- **Portable** (`.zip`): extract it into a folder of its own and run `cc-switch.exe`. To update, replace the files with the new ones.

Both use the same settings and encrypted keys, kept in `.cc-switch-privacy` in your user folder.

- Neither is code-signed. Windows SmartScreen may warn on the first start; choose **More info**, then **Run anyway**, after checking the SHA-256 below.
- The app never looks for updates by itself unless you turn that on. **Settings > About > Check for updates** checks once.
- What connects to the network, and when, is listed in [PRIVACY.md](https://github.com/LatentHarbor-create/cc-switch-privacy/blob/main/PRIVACY.md).
