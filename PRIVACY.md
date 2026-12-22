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
| GitHub, npm, PyPI and other tool sources | You open the Apps page, or install and update tools, skills and plugins | On use; the startup check is off |
| Your WebDAV or S3 server | You set up cloud sync | Off |
| App update server | Never; this build has no update channel | Unavailable |

Saved accounts and enabled aggregation features may refresh tokens or model lists in the background. The interface itself cannot load remote images or call remote hosts; the Tauri content security policy blocks both.

## What is stored on this computer

Data is kept in `~/.cc-switch-privacy`, separate from the official app.

- **API keys and several sign-in tokens are stored in plain text**, as in the official app. Anyone who can read your user folder can read them. Operating system keychain storage is planned.
- Many command-line tools also need the key in plain text in their own configuration files.
- Usage statistics are read from the tools' local session logs. They are not uploaded.

## Differences from the official app

- Cloud sync refuses to upload without an encryption key, and requires HTTPS except on this computer.
- The local proxy accepts only this computer unless you allow other devices.
- Relay presets, sponsor text and tracking parameters are removed. You can still add any endpoint yourself.
