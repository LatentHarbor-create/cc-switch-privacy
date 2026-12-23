# Privacy

CC Switch Privacy has no telemetry, analytics, crash reporting or project-run server. It is an unofficial fork of [CC Switch](https://github.com/farion1231/cc-switch) and is not affiliated with it.

## What connects to the network

| Destination | When | Default |
|---|---|---|
| The provider you configured | You use, test or query that provider | Only when used |
| Official account services (OpenAI, GitHub, Google, xAI, Kimi and others) | Sign-in, token renewal, quota checks | Quota checks are manual |
| models.dev or modelinfo.dev | Model price sync, or model details while editing a provider | Automatic sync is off |
| open.er-api.com, floatrates.com | You choose automatic exchange rates | Off |
| icanhazip.com, ipify.org, ipwho.is | You run the IP check | Manual |
| GitHub, npm, PyPI and other tool sources | You click "Check for updates" on the Apps page, or install and update tools, skills and plugins | On use; the startup check is off |
| Your WebDAV or S3 server | You set up cloud sync | Off |
| github.com and its download host githubusercontent.com | You click "Check for updates" in Settings > About or on the screen for a database that is too new. With automatic updates turned on: shortly after the start and every 6 hours. The request contains no identifier | Manual; automatic updates are off |
| Microsoft | Windows only: the WebView2 runtime that draws the window can contact Microsoft on its own | Blocked, see below |

A new installation makes no connection at startup. Saved accounts and enabled aggregation features may refresh tokens or model lists in the background. The interface itself cannot load remote images or call remote hosts; the Tauri content security policy blocks both.

On Windows the window is drawn by Microsoft's WebView2 runtime. This app starts the runtime with rules that stop it from looking up any host name, so it cannot reach Microsoft from inside the app. Microsoft does not guarantee these rules in future versions of the runtime. If a computer has no WebView2 runtime, the installer downloads it from Microsoft. Windows 11 and up-to-date Windows 10 already have it. The separate Edge update service that Windows uses to update the runtime is not part of this app and is not affected.

## What is stored on this computer

Data is kept in `~/.cc-switch-privacy`, separate from the official app.

- API keys, MCP server settings, sync passwords and saved account tokens are encrypted with AES-256-GCM. The key is kept in the system keychain (macOS Keychain, Windows Credential Manager, or Secret Service on Linux). Settings > General shows whether this is active.
- **Without a usable keychain, they are stored in plain text.** This is common on Linux systems without a desktop session.

Encryption does not cover:

- Programs that run under your own user account; they can ask the keychain for the key.
- The configuration files of the command-line tools. In direct mode, many tools need the key there in plain text.
- Backups you export yourself. They are plain text so they can be imported on another computer.
- Account folders in a tool's own format (Claude Code, Kimi Code), copies kept to restore an interrupted sign-in, and prompts or common settings you write yourself.

Automatic database backups stay encrypted and can only be restored on the computer that made them.

## What is off by default

- The background scan of the tools' local conversation logs for usage statistics. "Sync now" on the Usage page scans once. The statistics stay on this computer.
- The record of routed requests: time, provider, model, token counts, cost and error message, never the conversation. Turn it on in Settings > Routing.
- Detailed logging. The log file keeps warnings and errors.
- Full-text search in conversations, cloud sync, starting with the system, and access to the local proxy from other devices.
- Tools that are turned off on the Apps page. Their configuration files are not read at startup.
- The privacy filter for routed requests. It replaces personal data and keys in your prompts before they are sent. It stays off because it changes what the model sees and cannot be undone.

On by default, and local only: encrypted automatic database backups, and closing the window to the system tray.

## Differences from the official app

- Cloud sync refuses to upload without an encryption key, and requires HTTPS except on this computer.
- The local proxy accepts only this computer unless you allow other devices.
- Relay presets, sponsor text and tracking parameters are removed. You can still add any endpoint yourself.
- Services that run in mainland China are hidden until you turn them on in Settings > General.
