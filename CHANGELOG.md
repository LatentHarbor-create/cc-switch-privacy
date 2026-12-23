# Changelog

This file lists the changes of this fork. For the code it is based on, see the [CC Switch changelog](https://github.com/farion1231/cc-switch/blob/main/CHANGELOG.md).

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
