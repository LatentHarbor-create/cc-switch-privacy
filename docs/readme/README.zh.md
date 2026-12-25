# CC Switch Privacy

[<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ec-1f1e7.png" width="16" height="16" alt=""> English](../../README.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ea-1f1f8.png" width="16" height="16" alt=""> Español](README.es.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1eb-1f1f7.png" width="16" height="16" alt=""> Français](README.fr.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e7-1f1f7.png" width="16" height="16" alt=""> Português (Brasil)](README.pt.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f7-1f1fa.png" width="16" height="16" alt=""> Русский](README.ru.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e9-1f1ea.png" width="16" height="16" alt=""> Deutsch](README.de.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ef-1f1f5.png" width="16" height="16" alt=""> 日本語](README.ja.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f9-1f1f7.png" width="16" height="16" alt=""> Türkçe](README.tr.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f0-1f1f7.png" width="16" height="16" alt=""> 한국어](README.ko.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f9-1f1fc.png" width="16" height="16" alt=""> 繁體中文（台灣）](../../README_ZH-TW.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ed-1f1f0.png" width="16" height="16" alt=""> 繁體中文（香港）](README.zh-HK.md) · **<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e8-1f1f3.png" width="16" height="16" alt=""> 简体中文**

用一个桌面程序，管理 Claude Code、Codex、Gemini CLI 等 AI 编程工具的供应商、MCP 服务器、技能和用量。本项目是 [CC Switch](https://github.com/farion1231/cc-switch) 的非官方分支，适合重视隐私、不想看到广告，以及身在海外的用户。

- **隐私化。** 全新安装时，没有你的要求就不联网，保存的密钥会加密，会多读或多记数据的功能都默认关闭。
- **去广告化。** 移除赞助的中转站、推荐链接和跟踪参数；想用的供应商仍可以自己添加。
- **国际化，拿掉以中国为主的默认设置。** 云同步里的中国云服务全部删除，其他在中国大陆运营的服务默认隐藏，要你自己打开才会出现；界面有 12 种语言，错误信息也经过翻译。

**[下载](https://github.com/LatentHarbor-create/cc-switch-privacy/releases/latest)** — 64 位 Windows 10／11 安装版（可选自动更新）或便携版 · [隐私说明](../../PRIVACY.md) (English)

目前只编译了 Windows 版本，macOS 版本后续也会上线。

- **安装版**（`.exe`）：只为当前用户安装，不需要管理员权限。自动更新默认关闭，可到“设置 > 关于”打开；更新会在后台下载，用本项目的签名密钥验证，安装前先询问你。
- **便携版**（`.zip`）：解压到单独的文件夹，运行 `cc-switch.exe`。要更新时，到“设置 > 关于”检查更新，再用新文件覆盖旧文件。

两种共用同一份配置，放在用户文件夹的 `.cc-switch-privacy`，卸载时会保留。两种都没有代码签名，第一次运行时 Windows SmartScreen 可能会警告，请先核对发布页上的 SHA-256。请不要和官方版 CC Switch 同时运行，两者会修改同一份工具配置。

## 改了什么、为什么改

以下和本分支所依据的原版 CC Switch 4.0.60 比较。

### 隐私化

| 项目 | 原版 CC Switch 4.0.60 | CC Switch Privacy | 为什么改 |
|---|---|---|---|
| **遥测** | 没有 | 没有 | 原版已经做得好，保持不变 |
| **启动时的连接** | 检查程序更新、同步模型价格 | 全新安装时没有 | 打开程序，不该让别人知道你在用它 |
| **保存的 API 密钥** | 明文放在本地数据库 | 以 AES-256-GCM 加密，密钥放在系统钥匙串 | 文件被复制走，也不该泄露密钥 |
| **云同步** | 可选择是否加密 | 一律加密，并要求 HTTPS | 密钥不该以可读的形式送到服务器 |
| **扫描本地会话记录** | 开启，每 10 分钟一次 | 关闭 | 用量统计是可选功能，读取记录也应该是 |
| **记录路由请求** | 开启 | 关闭 | 不留下没人要求的记录 |
| **启动时读取的工具配置** | 连没在用的工具也会读 | 只读你打开的工具（一开始 7 种） | 只读需要的数据 |
| **其他设备使用本地代理** | 监听局域网时就允许 | 还要另外打开一个开关，默认关闭 | 代理会在请求里加上你的密钥 |

### 去广告化

| 项目 | 原版 CC Switch 4.0.60 | CC Switch Privacy | 为什么改 |
|---|---|---|---|
| **标为合作伙伴的预设** | 51 个 | 0 个 | 选供应商时不该夹带广告 |
| **Claude Code 的供应商预设** | 151 个 | 72 个 | 移除小型中转站，保留模型原厂、云平台和 OpenRouter 等大型平台 |
| **带推荐码或跟踪码的链接** | 超过 400 个 | 0 个 | 链接不该报告你从哪里来 |

### 国际化

| 项目 | 原版 CC Switch 4.0.60 | CC Switch Privacy | 为什么改 |
|---|---|---|---|
| **云同步的中国云服务** | 坚果云、阿里云 OSS、腾讯云 COS、华为云 OBS | **四家全部删除。** 保留 Nextcloud、群晖、AWS S3、Cloudflare R2、MinIO 和自定义服务器 | 不该把你的配置和密钥引导到中国的存储空间 |
| **界面语言** | 8 种 | 12 种 | 新增西班牙语、法语、巴西葡萄牙语和香港繁体中文，并修订台湾用语 |
| **程序核心的错误信息** | 大多是简体中文 | 英文；台湾和香港界面显示繁体中文，简体界面不变 | 看得懂，错误信息才有用 |
| **在中国大陆运营的服务** | 排在最前面 | 用一个开关隐藏，包括阿里云百炼（千问）、阶跃星辰、LongCat、火山引擎、百度千帆、腾讯、讯飞，以及 Kimi、智谱、MiniMax 的中国站 | 海外用户大多用不到 |
| **一开始显示的工具** | 全部 19 种，包括 WorkBuddy、CodeBuddy、Qoder、Kimi Code、ZCode | 只显示常用的 7 种，其他要你打开才会出现 | 只显示海外用户大多需要的 |
| **WorkBuddy 和 Qoder 的版本** | 中文界面默认国内版 | 所有语言都默认国际版 | 使用的语言不代表住在哪里 |

MIT · [LICENSE](../../LICENSE) · Copyright (c) 2025 Jason Young and contributors
