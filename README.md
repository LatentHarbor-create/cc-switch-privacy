# CC Switch Privacy

English | [繁體中文](README_ZH-TW.md) | [Privacy](PRIVACY.md) | [Changelog of the upstream project](CHANGELOG.md)

A privacy-focused, international fork of [CC Switch](https://github.com/farion1231/cc-switch): one desktop app to manage providers, MCP servers, skills and usage for Claude Code, Codex, Gemini CLI and other AI coding tools.

This is an unofficial fork. It is not affiliated with or endorsed by the CC Switch project.

## What is different

- No telemetry, and no automatic update, price or quota requests by default. See [PRIVACY.md](PRIVACY.md).
- No sponsored relays, affiliate links or tracking parameters. Presets cover model vendors, cloud platforms, local runtimes and a short list of large international platforms such as OpenRouter.
- Saved API keys are encrypted with a key from the system keychain, and cloud sync is always encrypted.
- Adds Spanish, French and Brazilian Portuguese to the interface (11 languages in total). Backend error messages are shown in English in every non-Chinese interface.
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
# For conflicts in src/config/*Presets.ts and src/i18n/locales, take upstream's side.
node scripts/privacy-presets.mjs
node scripts/privacy-identity.mjs
# localeParity.test.ts lists new strings that es.json, fr.json and pt.json still need.
node scripts/backend-messages.mjs   # add missing translations to src/i18n/backendMessages.json
pnpm typecheck && pnpm test:unit
```

Taking upstream's side of a locale file also drops this fork's own strings (`basedOnUpstream`, `encryptionKey*`, `remoteClients*`, `secretStorage`); restore them. The list of allowed platforms is in `src/config/presetPolicy.json`.

## License

MIT. Copyright (c) 2025 Jason Young and contributors. See [LICENSE](LICENSE).
