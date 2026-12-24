# CC Switch Privacy

[<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ec-1f1e7.png" width="16" height="16" alt=""> English](README.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ea-1f1f8.png" width="16" height="16" alt=""> Español](docs/readme/README.es.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1eb-1f1f7.png" width="16" height="16" alt=""> Français](docs/readme/README.fr.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e7-1f1f7.png" width="16" height="16" alt=""> Português (Brasil)](docs/readme/README.pt.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f7-1f1fa.png" width="16" height="16" alt=""> Русский](docs/readme/README.ru.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e9-1f1ea.png" width="16" height="16" alt=""> Deutsch](docs/readme/README.de.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ef-1f1f5.png" width="16" height="16" alt=""> 日本語](docs/readme/README.ja.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f9-1f1f7.png" width="16" height="16" alt=""> Türkçe](docs/readme/README.tr.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f0-1f1f7.png" width="16" height="16" alt=""> 한국어](docs/readme/README.ko.md) · **<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f9-1f1fc.png" width="16" height="16" alt=""> 繁體中文（台灣）** · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ed-1f1f0.png" width="16" height="16" alt=""> 繁體中文（香港）](docs/readme/README.zh-HK.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e8-1f1f3.png" width="16" height="16" alt=""> 简体中文](docs/readme/README.zh.md)

用一個桌面程式，管理 Claude Code、Codex、Gemini CLI 等 AI 程式設計工具的供應商、MCP 伺服器、技能和用量。本專案是 [CC Switch](https://github.com/farion1231/cc-switch) 的非官方分支，適合重視隱私、不想看到廣告，以及不在中國的使用者。

- **隱私化。** 全新安裝時，你沒有要求就不連網，儲存的金鑰會加密，會多讀或多記資料的功能都預設關閉。
- **去廣告化。** 移除贊助的轉接站、推薦連結和追蹤參數；想用的供應商仍可以自己新增。
- **國際化，拿掉以中國為主的預設。** 雲端同步裡的中國雲端服務全部刪除，其他在中國大陸營運的服務預設隱藏，要你自己打開才會出現；介面有 12 種語言，錯誤訊息也經過翻譯。

與 CC Switch 專案沒有隸屬或背書關係。更多說明：[隱私](PRIVACY.md)（英文）· [更新紀錄](CHANGELOG.md)（英文）

## 下載

到 [Releases](https://github.com/LatentHarbor-create/cc-switch-privacy/releases/latest) 下載，適用 64 位元 Windows 10／11。目前只編譯了 Windows 版本，macOS 版本後續也會上線；在那之前，其他系統要自行[建置](README.md#build)。

- **安裝版**（`.msi`）：只安裝給目前的使用者，不需要系統管理員權限，可以自動更新。自動更新預設關閉，要到「設定 > 關於」打開；打開後會在背景下載，安裝前先詢問你。
- **可攜版**（`.zip`）：解壓縮到單獨的資料夾，執行 `cc-switch.exe`。要更新時，到「設定 > 關於 > 檢查更新」下載新版，覆蓋原本的檔案即可。

兩種可以隨時互換，設定是共用的。兩種都沒有程式碼簽章，第一次執行時 Windows SmartScreen 可能會警告。請先核對發布頁上的 SHA-256，再點「其他資訊」→「仍要執行」。自動更新在安裝前，會先用本專案自己的簽章金鑰驗證檔案。

設定和加密後的金鑰放在使用者目錄的 `.cc-switch-privacy`，不在程式旁邊；解除安裝時會保留。

## 改了什麼、為什麼改

以下和本分支所依據的原版 CC Switch 4.0.60 比較。登入帳號或打開聚合功能後，程式可能在背景更新權杖或模型清單；所有連線都列在 [PRIVACY.md](PRIVACY.md)。

### 隱私化

| 項目 | 原版 CC Switch 4.0.60 | CC Switch Privacy | 為什麼改 |
|---|---|---|---|
| **遙測** | 沒有 | 沒有 | 原版已經做得好，維持不變 |
| **啟動時的連線** | 檢查程式更新、同步模型價格 | 全新安裝時沒有 | 打開程式，不該讓別人知道你在用它 |
| **儲存的 API 金鑰** | 明文放在本機資料庫 | 以 AES-256-GCM 加密，金鑰放在系統鑰匙圈 | 檔案被複製走，也不該洩漏金鑰 |
| **雲端同步** | 可選擇是否加密 | 一律加密，並要求 HTTPS | 金鑰不該以看得懂的形式送到伺服器 |
| **掃描本機對話紀錄** | 開啟，每 10 分鐘一次 | 關閉 | 用量統計是選用功能，讀取紀錄也應該是 |
| **記錄路由請求** | 開啟 | 關閉 | 不留下沒人要求的紀錄 |
| **啟動時讀取的工具設定** | 連沒在用的工具也會讀 | 只讀你打開的工具（一開始 7 種） | 只讀需要的資料 |
| **其他裝置使用本機代理** | 監聽區域網路時就允許 | 還要另外打開一個開關，預設關閉 | 代理會在請求裡加上你的金鑰 |

### 去廣告化

| 項目 | 原版 CC Switch 4.0.60 | CC Switch Privacy | 為什麼改 |
|---|---|---|---|
| **標示為合作夥伴的預設** | 51 個 | 0 個 | 選供應商時不該夾帶廣告 |
| **Claude Code 的供應商預設** | 151 個 | 72 個 | 移除小型轉接站，保留模型原廠、雲端平台和 OpenRouter 等大型平台 |
| **帶推薦碼或追蹤碼的連結** | 超過 400 個 | 0 個 | 連結不該回報你從哪裡來 |

### 國際化

| 項目 | 原版 CC Switch 4.0.60 | CC Switch Privacy | 為什麼改 |
|---|---|---|---|
| **雲端同步的中國雲端服務** | 堅果雲、阿里雲 OSS、騰訊雲 COS、華為雲 OBS | **四家全部刪除。** 保留 Nextcloud、群暉、AWS S3、Cloudflare R2、MinIO 和自訂伺服器 | 不該把你的設定和金鑰引導到中國的儲存空間 |
| **介面語言** | 8 種 | 12 種 | 新增西班牙文、法文、巴西葡萄牙文和香港繁體中文，並修訂台灣用語 |
| **程式核心的錯誤訊息** | 大多是簡體中文 | 英文；台灣和香港介面顯示繁體中文 | 看得懂，錯誤訊息才有用 |
| **在中國大陸營運的服務** | 排在最前面 | 用一個開關隱藏，包括阿里雲百鍊（千問）、階躍星辰、LongCat、火山引擎、百度千帆、騰訊、訊飛，以及 Kimi、智譜、MiniMax 的中國站 | 海外使用者大多用不到 |
| **一開始顯示的工具** | 全部 19 種，包括 WorkBuddy、CodeBuddy、Qoder、Kimi Code、ZCode | 只顯示常用的 7 種，其他要你打開才會出現 | 只顯示海外使用者大多需要的 |
| **WorkBuddy 和 Qoder 的版本** | 中文介面預設中國版 | 所有語言都預設國際版 | 使用的語言不代表住在哪裡 |

本程式使用獨立的 App ID、資料夾（`~/.cc-switch-privacy`）和連結協定（`ccswitchprivacy://`）。兩個程式會修改同一份 Claude Code、Codex、Gemini 設定，預設代理連接埠也相同（15721），請不要同時執行。

## 從官方版搬過來

在 CC Switch 匯出備份，再到本程式的設定匯入。原本的資料不會被更動；已在使用的中轉站會以一般供應商匯入。

## 建置與合併上游

指令請見 [README.md](README.md#build)。

## 授權

MIT。Copyright (c) 2025 Jason Young 與貢獻者，詳見 [LICENSE](LICENSE)。
