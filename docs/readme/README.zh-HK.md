# CC Switch Privacy

[<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ec-1f1e7.png" width="16" height="16" alt=""> English](../../README.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ea-1f1f8.png" width="16" height="16" alt=""> Español](README.es.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1eb-1f1f7.png" width="16" height="16" alt=""> Français](README.fr.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e7-1f1f7.png" width="16" height="16" alt=""> Português (Brasil)](README.pt.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f7-1f1fa.png" width="16" height="16" alt=""> Русский](README.ru.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e9-1f1ea.png" width="16" height="16" alt=""> Deutsch](README.de.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ef-1f1f5.png" width="16" height="16" alt=""> 日本語](README.ja.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f9-1f1f7.png" width="16" height="16" alt=""> Türkçe](README.tr.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f0-1f1f7.png" width="16" height="16" alt=""> 한국어](README.ko.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f9-1f1fc.png" width="16" height="16" alt=""> 繁體中文（台灣）](../../README_ZH-TW.md) · **<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ed-1f1f0.png" width="16" height="16" alt=""> 繁體中文（香港）** · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e8-1f1f3.png" width="16" height="16" alt=""> 简体中文](README.zh.md)

用一個桌面程式，管理 Claude Code、Codex、Gemini CLI 等 AI 編程工具的供應商、MCP 伺服器、技能和用量。本項目是 [CC Switch](https://github.com/farion1231/cc-switch) 的非官方分支，適合重視私隱、不想看到廣告，以及不在中國的用戶。

- **私隱化。** 全新安裝時，你沒有要求就不連網，儲存的密鑰會加密，會多讀或多記資料的功能都預設關閉。
- **去廣告化。** 移除贊助的轉接站、推薦連結和追蹤參數；想用的供應商仍可以自己新增。
- **國際化，拿掉以中國為主的預設。** 雲端同步裡的中國雲端服務全部刪除，其他在中國大陸營運的服務預設隱藏，要你自己打開才會出現；介面有 12 種語言，錯誤訊息也經過翻譯。

**[下載](https://github.com/LatentHarbor-create/cc-switch-privacy/releases/latest)** — 64 位元 Windows 10／11 安裝版（可選擇自動更新）或可攜版 · [私隱說明](../../PRIVACY.md) (English)

目前只編譯了 Windows 版本，macOS 版本稍後也會推出。

- **安裝版**（`.exe`）：只安裝給目前的用戶，不需要系統管理員權限。自動更新預設關閉，可到「設定 > 關於」打開；更新會在背景下載，用本項目的簽署密鑰驗證，安裝前先詢問你。
- **可攜版**（`.zip`）：解壓縮到獨立的資料夾，執行 `cc-switch.exe`。要更新時，到「設定 > 關於」檢查更新，再用新檔案覆蓋舊檔案。

兩種共用同一份設定，放在用戶資料夾的 `.cc-switch-privacy`，解除安裝時會保留。兩種都沒有程式碼簽署，第一次執行時 Windows SmartScreen 可能會警告，請先核對發布頁上的 SHA-256。請不要和官方版 CC Switch 同時執行，兩者會修改同一份工具設定。

## 改了什麼、為什麼改

以下和本分支所依據的原版 CC Switch 4.0.60 比較。

### 私隱化

| 項目 | 原版 CC Switch 4.0.60 | CC Switch Privacy | 為什麼改 |
|---|---|---|---|
| **遙測** | 沒有 | 沒有 | 原版已經做得好，維持不變 |
| **啟動時的連線** | 檢查程式更新、同步模型價格 | 全新安裝時沒有 | 打開程式，不該讓別人知道你在用它 |
| **儲存的 API 密鑰** | 明文放在本機數據庫 | 以 AES-256-GCM 加密，密鑰放在系統鑰匙圈 | 檔案被複製走，也不該洩漏密鑰 |
| **雲端同步** | 可選擇是否加密 | 一律加密，並要求 HTTPS | 密鑰不該以看得懂的形式送到伺服器 |
| **掃描本機對話記錄** | 開啟，每 10 分鐘一次 | 關閉 | 用量統計是選用功能，讀取記錄也應該是 |
| **記錄路由請求** | 開啟 | 關閉 | 不留下沒人要求的記錄 |
| **啟動時讀取的工具設定** | 連沒在用的工具也會讀 | 只讀你打開的工具（一開始 7 種） | 只讀需要的資料 |
| **其他裝置使用本機代理** | 監聽區域網絡時就允許 | 還要另外打開一個開關，預設關閉 | 代理會在請求裡加上你的密鑰 |

### 去廣告化

| 項目 | 原版 CC Switch 4.0.60 | CC Switch Privacy | 為什麼改 |
|---|---|---|---|
| **標示為合作夥伴的預設** | 51 個 | 0 個 | 選供應商時不該夾帶廣告 |
| **Claude Code 的供應商預設** | 151 個 | 72 個 | 移除小型轉接站，保留模型原廠、雲端平台和 OpenRouter 等大型平台 |
| **帶推薦碼或追蹤碼的連結** | 超過 400 個 | 0 個 | 連結不該回報你從哪裡來 |

### 國際化

| 項目 | 原版 CC Switch 4.0.60 | CC Switch Privacy | 為什麼改 |
|---|---|---|---|
| **雲端同步的中國雲端服務** | 堅果雲、阿里雲 OSS、騰訊雲 COS、華為雲 OBS | **四家全部刪除。** 保留 Nextcloud、群暉、AWS S3、Cloudflare R2、MinIO 和自訂伺服器 | 不該把你的設定和密鑰引導到中國的儲存空間 |
| **介面語言** | 8 種 | 12 種 | 新增西班牙文、法文、巴西葡萄牙文和香港繁體中文，並修訂台灣用語 |
| **程式核心的錯誤訊息** | 大多是簡體中文 | 英文；台灣和香港介面顯示繁體中文 | 看得懂，錯誤訊息才有用 |
| **在中國大陸營運的服務** | 排在最前面 | 用一個開關隱藏，包括阿里雲百鍊（千問）、階躍星辰、LongCat、火山引擎、百度千帆、騰訊、訊飛，以及 Kimi、智譜、MiniMax 的中國站 | 海外用戶大多用不到 |
| **一開始顯示的工具** | 全部 19 種，包括 WorkBuddy、CodeBuddy、Qoder、Kimi Code、ZCode | 只顯示常用的 7 種，其他要你打開才會出現 | 只顯示海外用戶大多需要的 |
| **WorkBuddy 和 Qoder 的版本** | 中文介面預設中國版 | 所有語言都預設國際版 | 使用的語言不代表住在哪裡 |

MIT · [LICENSE](../../LICENSE) · Copyright (c) 2025 Jason Young and contributors
