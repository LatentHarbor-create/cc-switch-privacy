# CC Switch Privacy

[<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ec-1f1e7.png" width="16" height="16" alt=""> English](../../README.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ea-1f1f8.png" width="16" height="16" alt=""> Español](README.es.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1eb-1f1f7.png" width="16" height="16" alt=""> Français](README.fr.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e7-1f1f7.png" width="16" height="16" alt=""> Português (Brasil)](README.pt.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f7-1f1fa.png" width="16" height="16" alt=""> Русский](README.ru.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e9-1f1ea.png" width="16" height="16" alt=""> Deutsch](README.de.md) · **<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ef-1f1f5.png" width="16" height="16" alt=""> 日本語** · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f9-1f1f7.png" width="16" height="16" alt=""> Türkçe](README.tr.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f0-1f1f7.png" width="16" height="16" alt=""> 한국어](README.ko.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f9-1f1fc.png" width="16" height="16" alt=""> 繁體中文（台灣）](../../README_ZH-TW.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ed-1f1f0.png" width="16" height="16" alt=""> 繁體中文（香港）](README.zh-HK.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e8-1f1f3.png" width="16" height="16" alt=""> 简体中文](README.zh.md)

Claude Code、Codex、Gemini CLI などの AI コーディングツールのプロバイダー、MCP サーバー、スキル、使用量を 1 つのデスクトップアプリで管理できます。プライバシーを重視し、広告がなく、中国国外でも使いやすいことを目指した [CC Switch](https://github.com/farion1231/cc-switch) の非公式フォークです。

- **プライバシー。** 新規インストール後は指示があるまで通信せず、保存したキーは暗号化します。必要以上に読み取ったり記録したりする機能は、初期設定でオフです。
- **広告なし。** スポンサーの中継サービス、紹介リンク、追跡パラメーターを削除しました。プロバイダーは自分で自由に追加できます。
- **国際化、中国向けの初期設定を排除。** 中国のクラウドストレージをクラウド同期から削除し、中国本土で運営されるその他のサービスはオンにするまで非表示です。表示は 12 言語で、エラーメッセージも翻訳しています。

**[ダウンロード](https://github.com/LatentHarbor-create/cc-switch-privacy/releases/latest)** — 64 ビット版 Windows 10・11 用インストーラー（自動更新は任意）とポータブル版 · [プライバシーの詳細](../../PRIVACY.md) (English)

現在ビルド済みなのは Windows 版のみです。macOS 版も今後公開する予定です。

- **インストーラー**（`.msi`）：現在のユーザーだけにインストールし、管理者権限は不要です。自動更新は初期設定でオフです。**設定 > 情報** でオンにすると、バックグラウンドでダウンロードし、このプロジェクトの署名鍵で検証してから、確認のうえでインストールします。
- **ポータブル版**（`.zip`）：専用のフォルダーに展開し、`cc-switch.exe` を実行します。更新するときは **設定 > 情報** でアップデートを確認し、ファイルを新しいものに置き換えます。

どちらもユーザーフォルダーの `.cc-switch-privacy` にある同じ設定を使います。アンインストールしても設定は残ります。どちらもコード署名がないため、初回起動時に Windows SmartScreen の警告が出ることがあります。先に SHA-256 をリリースページの値と比べてください。公式の CC Switch とは同時に実行しないでください。両方が同じツール設定を変更します。

## 変更点とその理由

このフォークの元になった CC Switch 4.0.60 との比較です。

### プライバシー

| 項目 | CC Switch 4.0.60 | CC Switch Privacy | 理由 |
|---|---|---|---|
| **テレメトリー** | なし | なし | 元から良い状態のため維持 |
| **起動時の通信** | アプリの更新確認、モデル価格の同期 | 新規インストールではなし | アプリを開いただけで利用が知られるべきではないため |
| **保存した API キー** | ローカルデータベースに平文 | AES-256-GCM で暗号化、鍵はシステムのキーチェーン | ファイルがコピーされてもキーを漏らさないため |
| **クラウド同期** | 暗号化は任意 | 暗号化と HTTPS が必須 | 読める状態のキーをサーバーに送らないため |
| **ローカルの会話ログの読み取り** | オン、10 分ごと | オフ | 統計は任意の機能なので、読み取りも任意に |
| **ルーティングしたリクエストの記録** | オン | オフ | 頼まれていない履歴を残さないため |
| **起動時に読むツール設定** | 使っていないツールの設定も対象 | オンにしたツールのみ（最初は 7 つ） | 必要なものだけを読むため |
| **他の端末からのローカルプロキシ利用** | ネットワークで待ち受けると許可 | 別のスイッチも必要、初期設定はオフ | プロキシがリクエストにキーを付けるため |

### 広告なし

| 項目 | CC Switch 4.0.60 | CC Switch Privacy | 理由 |
|---|---|---|---|
| **パートナー表示のプリセット** | 51 | 0 | プロバイダーの選択に広告を持ち込まないため |
| **Claude Code 用プリセット** | 151 | 72 | 小規模な中継サービスを削除し、モデル開発元、クラウド、OpenRouter などの大手は維持 |
| **紹介・追跡コード付きリンク** | 400 以上 | 0 | どこから来たかをリンクで伝えないため |

### 国際化

| 項目 | CC Switch 4.0.60 | CC Switch Privacy | 理由 |
|---|---|---|---|
| **クラウド同期の中国系ストレージ** | Jianguoyun（堅果雲）、Alibaba Cloud OSS、Tencent Cloud COS、Huawei Cloud OBS | **4 つともすべて削除。** Nextcloud、Synology、AWS S3、Cloudflare R2、MinIO、カスタムサーバーは維持 | 設定やキーを中国のストレージへ誘導しないため |
| **表示言語** | 8 | 12 | スペイン語、フランス語、ブラジルポルトガル語、香港の繁体字を追加し、台湾の用語を見直し |
| **内部のエラーメッセージ** | 大半が簡体字中国語 | 英語、台湾と香港では繁体字中国語 | 読めないエラーは役に立たないため |
| **中国本土のサービス** | 先頭に表示 | 1 つのスイッチで非表示（主なもの）：Alibaba Cloud Bailian（Qwen）、StepFun、LongCat、Volcengine、Baidu Qianfan、Tencent、iFlytek、および Kimi・Zhipu・MiniMax の中国本土サイト | 国外の多くのユーザーは利用できないため |
| **最初に表示するツール** | WorkBuddy、CodeBuddy、Qoder、Kimi Code、ZCode を含む 19 種類すべて | よく使われる 7 種類。残りはオンにするまで無効 | 国外の多くのユーザーに必要なものだけを表示するため |
| **WorkBuddy と Qoder のエディション** | 中国語表示では中国版 | どの言語でも国際版 | 言語だけでは居住地は分からないため |

MIT · [LICENSE](../../LICENSE) · Copyright (c) 2025 Jason Young and contributors
