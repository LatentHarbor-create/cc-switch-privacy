# CC Switch Privacy

[English](README.md) | 繁體中文 | [隱私說明](PRIVACY.md)

以隱私保護和國際化為主的 [CC Switch](https://github.com/farion1231/cc-switch) 分支：用一個桌面程式管理 Claude Code、Codex、Gemini CLI 等 AI 程式工具的供應商、MCP、技能與用量。

這是非官方分支，與 CC Switch 專案沒有隸屬或背書關係。

## 下載

到 [Releases](https://github.com/LatentHarbor-create/cc-switch-privacy/releases) 下載壓縮檔。目前提供 64 位元 Windows 10／11 可攜版，其他系統暫時要自行[建置](README.md#build)。

1. 解壓縮到單獨的資料夾，執行 `cc-switch.exe`。
2. 程式沒有程式碼簽章，第一次執行時 Windows SmartScreen 可能會警告。請先核對發布頁上的 SHA-256，再點「其他資訊」→「仍要執行」。
3. 要更新時，到「設定 > 關於 > 檢查更新」下載新版，覆蓋原本的檔案即可。

設定和加密後的金鑰放在使用者目錄的 `.cc-switch-privacy`，不在程式旁邊。

## 有什麼不同

- 沒有遙測，啟動時也不連網；更新、工具版本、價格和額度都要你按了才查。詳見 [PRIVACY.md](PRIVACY.md)。
- 掃描本機對話紀錄、記錄路由請求，都預設關閉。
- 一開始只顯示常用工具：Claude Code、Claude Desktop、Codex、Gemini CLI、Antigravity、Grok Build、Pi。其他工具在「應用」頁打開後才會顯示，也才會讀取它們的設定。
- 在中國大陸營運的服務預設隱藏，可在「設定 > 一般 > 顯示中國大陸服務」打開。
- 沒有贊助中轉站、推廣連結和追蹤參數。預設只有模型原廠、雲端平台、本機推理，以及 OpenRouter 等少數大型國際平台。
- 已儲存的 API 金鑰使用系統鑰匙圈中的金鑰加密，雲端同步也一律加密。
- 介面有 12 種語言，會跟隨系統語言。新增西班牙文、法文、巴西葡萄牙文和香港繁體中文，並修訂台灣用語。
- 本機代理預設不開放給其他裝置。
- 使用獨立的 App ID、資料夾（`~/.cc-switch-privacy`）和連結協定（`ccswitchprivacy://`）。

兩個程式會修改同一份 Claude Code、Codex、Gemini 設定，預設代理連接埠也相同（15721），請不要同時執行。

## 從官方版搬過來

在 CC Switch 匯出備份，再到本程式的設定匯入。原本的資料不會被更動；已在使用的中轉站會以一般供應商匯入。

## 建置與合併上游

指令請見 [README.md](README.md#build)。

## 授權

MIT。Copyright (c) 2025 Jason Young 與貢獻者，詳見 [LICENSE](LICENSE)。
