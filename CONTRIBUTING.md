# Contributing

Issues and pull requests are welcome in English or Chinese. For a larger change, please open an issue first.

This fork stays close to [CC Switch](https://github.com/farion1231/cc-switch) so that its fixes can be merged often. General features and fixes are better sent there. What belongs here:

- Privacy: fewer connections, less stored data, safer defaults
- Translations and defaults that suit users outside mainland China
- Packaging of this fork

## Rules

- **Nothing new goes online on its own.** A new connection needs a user action or a setting that is off by default, and an entry in [PRIVACY.md](PRIVACY.md).
- **No relay or affiliate presets.** The allowed platforms are listed in `src/config/presetPolicy.json`. Users can add any other endpoint themselves.
- **Mainland China services** stay behind the "Show mainland China services" switch (`src/lib/mainlandServices.ts`).
- Text for the interface goes into every file in `src/i18n/locales`. Edit `zh-TW.json` by hand, then run `node scripts/locale-zh.mjs`, which checks its wording and writes `zh-HK.json`.

## Development

See [README.md](README.md#build). Before opening a pull request:

```sh
pnpm typecheck
pnpm format:check
pnpm test:unit
cargo fmt --check --manifest-path src-tauri/Cargo.toml
cargo clippy --all-targets --manifest-path src-tauri/Cargo.toml -- -D warnings
cargo test --manifest-path src-tauri/Cargo.toml
```

`tests/privacy` pins the defaults and the wording rules. By contributing you agree that your work is released under the [MIT license](LICENSE).
