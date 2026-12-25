# Changelog

This file lists the changes of this fork. For the code it is based on, see the [CC Switch changelog](https://github.com/farion1231/cc-switch/blob/main/CHANGELOG.md).

## 0.1.3

- The Windows installer speaks the language of Windows: English, Spanish, French, Brazilian Portuguese, Russian, German, Japanese, Turkish, Korean, Traditional Chinese (also for Hong Kong) or Simplified Chinese. It is now an `.exe` file, because an `.msi` holds only one language.
- An installed 0.1.2 can update to it from inside the app. The old version is removed on the way; its folder, the settings and "start with the system" stay as they were.

## 0.1.2

- New installer for Windows. It installs for your user account without administrator rights, next to the official CC Switch if you have it. The portable version stays available and uses the same settings.
- The installed version can update itself. This is off until you turn it on in **Settings > About**. It downloads in the background, checks the file against this project's signing key and asks before installing.
- The language menu shows flags. The themes are called Light and Dark.
- If the database comes from a newer version of the app, the button on the start screen works: it checks for an update, then installs it or opens the download. It goes online only when you click it.
- The Synology example for cloud sync uses the HTTPS address (port 5006). The old HTTP example could not work, because the app refuses unencrypted sync.

## 0.1.1

- "Check for updates" reads a file attached to the release instead of GitHub's API, so it no longer fails behind a VPN or on a shared connection (HTTP 403). It still runs only when you click it.
- If the check fails, the message has a button that opens the release page.

## 0.1.0

First release, based on CC Switch 4.0.60. Portable version for Windows.

**Privacy**

- Saved API keys, tokens and MCP settings are encrypted with a key from the system keychain. Cloud sync is always encrypted.
- A new installation makes no connection at startup. It checks for its own updates, tool updates, prices, exchange rates and account quota only when asked to.
- The background scan of local conversation logs, the record of routed requests and the detailed log are off by default. Tools that are turned off on the Apps page are not read at startup.
- The WebView2 runtime cannot contact Microsoft from inside the app, and the windows have only the permissions they use.
- The privacy filter also recognises international phone numbers and Taiwan, Hong Kong and United States ID numbers.

**International**

- Sponsored relays, their logos and quota lookups, affiliate links and tracking parameters are removed. The Chinese cloud storage services in cloud sync (Jianguoyun, Alibaba Cloud OSS, Tencent Cloud COS and Huawei Cloud OBS) are deleted.
- Services that run in mainland China are hidden until they are switched on. WorkBuddy, Qoder and Kimi use the international edition by default.
- New interface languages: Spanish, French, Brazilian Portuguese and Traditional Chinese for Hong Kong. The Taiwan wording is revised, and backend messages are translated into English and Traditional Chinese.
