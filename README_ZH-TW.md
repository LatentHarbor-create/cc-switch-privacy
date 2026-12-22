# CC Switch Privacy

[English](README.md) | 繁體中文 | [隱私說明](PRIVACY.md)

以隱私保護和國際化為主的 [CC Switch](https://github.com/farion1231/cc-switch) 分支：用一個桌面程式管理 Claude Code、Codex、Gemini CLI 等 AI 程式工具的供應商、MCP、技能與用量。

這是非官方分支，與 CC Switch 專案沒有隸屬或背書關係。

## 有什麼不同

- 沒有遙測；預設不會自動查更新、價格或額度。詳見 [PRIVACY.md](PRIVACY.md)。
- 沒有贊助中轉站、推廣連結和追蹤參數。預設只有模型原廠、雲端平台、本機推理，以及 OpenRouter 等少數大型國際平台。
- 已儲存的 API 金鑰使用系統鑰匙圈中的金鑰加密，雲端同步也一律加密。
- 新增西班牙文、法文、巴西葡萄牙文介面（共 11 種語言）。非中文介面會以英文顯示後端錯誤訊息。
- 本機代理預設不開放給其他裝置。
- 使用獨立的 App ID、資料夾（`~/.cc-switch-privacy`）和連結協定（`ccswitchprivacy://`）。

兩個程式會修改同一份 Claude Code、Codex、Gemini 設定，預設代理連接埠也相同（15721），請不要同時執行。

## 從官方版搬過來

在 CC Switch 匯出備份，再到本程式的設定匯入。原本的資料不會被更動；已在使用的中轉站會以一般供應商匯入。

## 建置與合併上游

指令請見 [README.md](README.md#build)。

## 授權

MIT。Copyright (c) 2025 Jason Young 與貢獻者，詳見 [LICENSE](LICENSE)。
