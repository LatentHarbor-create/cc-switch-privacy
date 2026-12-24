# CC Switch Privacy

[<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ec-1f1e7.png" width="16" height="16" alt=""> English](../../README.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ea-1f1f8.png" width="16" height="16" alt=""> Español](README.es.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1eb-1f1f7.png" width="16" height="16" alt=""> Français](README.fr.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e7-1f1f7.png" width="16" height="16" alt=""> Português (Brasil)](README.pt.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f7-1f1fa.png" width="16" height="16" alt=""> Русский](README.ru.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e9-1f1ea.png" width="16" height="16" alt=""> Deutsch](README.de.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ef-1f1f5.png" width="16" height="16" alt=""> 日本語](README.ja.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f9-1f1f7.png" width="16" height="16" alt=""> Türkçe](README.tr.md) · **<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f0-1f1f7.png" width="16" height="16" alt=""> 한국어** · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f9-1f1fc.png" width="16" height="16" alt=""> 繁體中文（台灣）](../../README_ZH-TW.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ed-1f1f0.png" width="16" height="16" alt=""> 繁體中文（香港）](README.zh-HK.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e8-1f1f3.png" width="16" height="16" alt=""> 简体中文](README.zh.md)

Claude Code, Codex, Gemini CLI 등 AI 코딩 도구의 공급자, MCP 서버, 스킬, 사용량을 하나의 데스크톱 앱에서 관리합니다. 개인정보 보호를 중시하고, 광고가 없으며, 중국 밖에서도 쓰기 편하도록 만든 [CC Switch](https://github.com/farion1231/cc-switch)의 비공식 포크입니다.

- **개인정보 보호.** 새로 설치하면 요청하기 전에는 인터넷에 연결하지 않고, 저장한 키를 암호화하며, 필요 이상으로 읽거나 기록하는 기능은 기본적으로 꺼져 있습니다.
- **광고 없음.** 후원 중계 서비스, 추천 링크, 추적 매개변수를 제거했습니다. 원하는 공급자는 직접 추가할 수 있습니다.
- **중국 중심 기본값이 없는 국제판.** 중국 클라우드 저장소를 클라우드 동기화에서 삭제했고, 중국 본토에서 운영되는 다른 서비스는 켜기 전까지 숨깁니다. 12개 언어와 번역된 오류 메시지를 제공합니다.

**[다운로드](https://github.com/LatentHarbor-create/cc-switch-privacy/releases/latest)** — 64비트 Windows 10·11용 설치 프로그램(자동 업데이트 선택 가능) 또는 포터블 버전 · [개인정보 보호 세부 내용](../../PRIVACY.md) (English)

현재는 Windows 버전만 빌드되어 있으며, macOS 버전도 추후 공개할 예정입니다.

- **설치 프로그램** (`.msi`): 현재 사용자 계정에만 설치되며 관리자 권한이 필요 없습니다. 자동 업데이트는 기본으로 꺼져 있으며 **설정 > 정보**에서 켤 수 있습니다. 백그라운드에서 내려받아 이 프로젝트의 서명 키로 검증하고, 설치 전에 먼저 묻습니다.
- **포터블 버전** (`.zip`): 별도의 폴더에 압축을 풀고 `cc-switch.exe`를 실행하세요. 업데이트하려면 **설정 > 정보**에서 업데이트를 확인하고 파일을 새 파일로 바꾸세요.

두 버전은 사용자 폴더의 `.cc-switch-privacy`에 있는 같은 설정을 사용하며, 제거해도 설정은 남습니다. 둘 다 코드 서명이 없어 처음 실행할 때 Windows SmartScreen 경고가 나타날 수 있습니다. 먼저 SHA-256을 릴리스 페이지의 값과 비교하세요. 공식 CC Switch와 동시에 실행하지 마세요. 두 앱이 같은 도구 설정을 변경합니다.

## 무엇을 왜 바꾸었나

이 포크의 기반인 CC Switch 4.0.60과 비교한 내용입니다.

### 개인정보 보호

| 항목 | CC Switch 4.0.60 | CC Switch Privacy | 이유 |
|---|---|---|---|
| **원격 분석** | 없음 | 없음 | 원래 좋았으므로 그대로 유지 |
| **시작할 때의 연결** | 앱 업데이트 확인, 모델 가격 동기화 | 새로 설치한 경우 없음 | 앱을 여는 것만으로 사용 사실이 알려져서는 안 됨 |
| **저장된 API 키** | 로컬 데이터베이스에 평문 저장 | AES-256-GCM, 키는 시스템 키체인에 보관 | 파일이 복사되어도 키가 노출되지 않도록 |
| **클라우드 동기화** | 암호화 선택 | 암호화와 HTTPS 필수 | 읽을 수 있는 상태로 키가 서버에 전달되지 않도록 |
| **로컬 대화 기록 읽기** | 켜짐, 10분마다 | 꺼짐 | 통계는 선택 사항이므로 읽기도 선택 사항 |
| **라우팅된 요청 기록** | 켜짐 | 꺼짐 | 요청하지 않은 기록을 남기지 않음 |
| **시작할 때 읽는 도구 설정** | 사용하지 않는 도구의 설정도 포함 | 켜 둔 도구만(처음에는 7개) | 필요한 것만 읽음 |
| **다른 기기에서 로컬 프록시 사용** | 네트워크에서 수신하면 허용 | 별도 스위치도 필요, 기본값은 꺼짐 | 프록시가 요청에 키를 추가하기 때문 |

### 광고 없음

| 항목 | CC Switch 4.0.60 | CC Switch Privacy | 이유 |
|---|---|---|---|
| **파트너로 표시된 프리셋** | 51 | 0 | 공급자 선택에 광고가 섞여서는 안 됨 |
| **Claude Code용 프리셋** | 151 | 72 | 소규모 중계 서비스 제거, 모델 개발사·클라우드·OpenRouter 같은 대형 플랫폼은 유지 |
| **추천·추적 코드가 있는 링크** | 400개 이상 | 0 | 링크로 유입 경로를 알리지 않음 |

### 국제화

| 항목 | CC Switch 4.0.60 | CC Switch Privacy | 이유 |
|---|---|---|---|
| **클라우드 동기화의 중국 저장소** | Jianguoyun, Alibaba Cloud OSS, Tencent Cloud COS, Huawei Cloud OBS | **네 가지 모두 삭제.** Nextcloud, Synology, AWS S3, Cloudflare R2, MinIO, 사용자 지정 서버는 유지 | 설정과 키가 중국 저장소로 유도되지 않도록 |
| **인터페이스 언어** | 8 | 12 | 스페인어, 프랑스어, 브라질 포르투갈어, 홍콩 중국어 추가, 대만 표현 개선 |
| **내부 오류 메시지** | 대부분 중국어 간체 | 영어, 대만·홍콩은 중국어 번체 | 읽을 수 없는 오류는 도움이 되지 않음 |
| **중국 본토 서비스** | 맨 앞에 표시 | 스위치 하나로 숨김(주요 서비스): Alibaba Cloud Bailian(Qwen), StepFun, LongCat, Volcengine, Baidu Qianfan, Tencent, iFlytek 및 Kimi·Zhipu·MiniMax의 중국 본토 사이트 | 해외 사용자 대부분은 이용할 수 없음 |
| **처음 표시되는 도구** | WorkBuddy, CodeBuddy, Qoder, Kimi Code, ZCode를 포함한 19개 전체 | 널리 쓰이는 7개, 나머지는 켜기 전까지 꺼짐 | 해외 사용자 대부분에게 필요한 것만 표시 |
| **WorkBuddy와 Qoder 에디션** | 중국어 인터페이스에서는 중국판 | 모든 언어에서 국제판 | 언어로 거주지를 알 수는 없음 |

MIT · [LICENSE](../../LICENSE) · Copyright (c) 2025 Jason Young and contributors
