# CC Switch Privacy

[<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ec-1f1e7.png" width="16" height="16" alt=""> English](../../README.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ea-1f1f8.png" width="16" height="16" alt=""> Español](README.es.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1eb-1f1f7.png" width="16" height="16" alt=""> Français](README.fr.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e7-1f1f7.png" width="16" height="16" alt=""> Português (Brasil)](README.pt.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f7-1f1fa.png" width="16" height="16" alt=""> Русский](README.ru.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e9-1f1ea.png" width="16" height="16" alt=""> Deutsch](README.de.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ef-1f1f5.png" width="16" height="16" alt=""> 日本語](README.ja.md) · **<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f9-1f1f7.png" width="16" height="16" alt=""> Türkçe** · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f0-1f1f7.png" width="16" height="16" alt=""> 한국어](README.ko.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f9-1f1fc.png" width="16" height="16" alt=""> 繁體中文（台灣）](../../README_ZH-TW.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ed-1f1f0.png" width="16" height="16" alt=""> 繁體中文（香港）](README.zh-HK.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e8-1f1f3.png" width="16" height="16" alt=""> 简体中文](README.zh.md)

Claude Code, Codex, Gemini CLI ve diğer yapay zekâ kodlama araçlarının sağlayıcılarını, MCP sunucularını, becerilerini ve kullanımını yöneten tek bir masaüstü uygulaması. Gizlilik, reklamsızlık ve Çin dışında da rahat kullanılan bir arayüz isteyenler için [CC Switch](https://github.com/farion1231/cc-switch) projesinin resmî olmayan bir çatalıdır.

- **Gizlilik.** Yeni kurulumda siz istemeden bağlantı kurulmaz, kayıtlı anahtarlar şifrelenir, gerekenden fazlasını okuyan veya kaydeden özellikler varsayılan olarak kapalıdır.
- **Reklamsız.** Sponsorlu aracılar, yönlendirme bağlantıları ve izleme parametreleri kaldırıldı. İstediğiniz sağlayıcıyı yine kendiniz ekleyebilirsiniz.
- **Uluslararası, Çin'e göre ayarlanmış varsayılanlar olmadan.** Çin bulut depolama hizmetleri eşitlemeden silindi, Çin anakarasındaki diğer hizmetler siz açana kadar gizli, arayüz ise çevrilmiş hata iletileriyle on iki dilde.

**[İndir](https://github.com/LatentHarbor-create/cc-switch-privacy/releases/latest)** — 64 bit Windows 10 ve 11 için isteğe bağlı otomatik güncellemeli yükleyici veya taşınabilir sürüm · [Gizlilik ayrıntıları](../../PRIVACY.md) (English)

Şimdilik yalnızca Windows sürümü derlendi; macOS sürümü daha sonra gelecek.

- **Yükleyici** (`.exe`): yalnızca kendi kullanıcı hesabınıza kurulur, yönetici izni gerekmez. Otomatik güncellemeler kapalıdır; **Ayarlar > Hakkında** bölümünden açabilirsiniz. Güncellemeler arka planda indirilir, bu projenin imza anahtarıyla doğrulanır ve kurulmadan önce size sorulur.
- **Taşınabilir sürüm** (`.zip`): ayrı bir klasöre çıkarın ve `cc-switch.exe` dosyasını çalıştırın. Güncellemek için **Ayarlar > Hakkında** bölümünden güncellemeleri kontrol edin ve dosyaları yenileriyle değiştirin.

İkisi de kullanıcı klasörünüzdeki `.cc-switch-privacy` içinde bulunan aynı ayarları kullanır; program kaldırıldığında ayarlar kalır. İkisinde de kod imzası yoktur, bu yüzden Windows SmartScreen ilk açılışta uyarabilir. Önce SHA-256 değerini sürüm sayfasındakiyle karşılaştırın. Uygulamayı resmi CC Switch ile aynı anda çalıştırmayın; ikisi de aynı araç ayarlarını değiştirir.

## Neler değişti ve neden

Bu çatalın temel aldığı CC Switch 4.0.60 sürümüyle karşılaştırma.

### Gizlilik

| Konu | CC Switch 4.0.60 | CC Switch Privacy | Neden |
|---|---|---|---|
| **Telemetri** | Yok | Yok | Zaten iyiydi; öyle kaldı |
| **Açılıştaki bağlantılar** | Güncelleme denetimi, model fiyatı eşitleme | Yeni kurulumda yok | Uygulamayı açmak, onu kullandığınızı kimseye bildirmemeli |
| **Kayıtlı API anahtarları** | Yerel veritabanında düz metin | AES-256-GCM, anahtar sistem anahtar zincirinde | Kopyalanan bir dosya anahtarlarınızı ele vermemeli |
| **Bulut eşitleme** | Şifreleme isteğe bağlı | Şifreleme ve HTTPS zorunlu | Anahtarlar sunucuya okunabilir biçimde ulaşmamalı |
| **Yerel konuşma günlüklerinin okunması** | Açık, 10 dakikada bir | Kapalı | İstatistikler isteğe bağlı, okuma da öyle olmalı |
| **Yönlendirilen isteklerin kaydı** | Açık | Kapalı | İstenmeyen geçmiş tutulmasın |
| **Açılışta okunan araç ayarları** | Kullanmadığınız araçlarınki de dahil | Yalnızca açtıklarınız (başta 7) | Yalnızca gerekeni okumak |
| **Diğer cihazlardan yerel vekil sunucu** | Ağı dinliyorsa izinli | Ayrıca varsayılan olarak kapalı bir anahtar gerekir | Vekil sunucu isteklere anahtarlarınızı ekler |

### Reklamsız

| Konu | CC Switch 4.0.60 | CC Switch Privacy | Neden |
|---|---|---|---|
| **Ortak olarak işaretli ön ayarlar** | 51 | 0 | Sağlayıcı seçiminde reklam olmamalı |
| **Claude Code ön ayarları** | 151 | 72 | Küçük aracılar çıkarıldı; model üreticileri, bulutlar ve OpenRouter gibi büyük platformlar kaldı |
| **Yönlendirme veya izleme kodlu bağlantılar** | 400'den fazla | 0 | Bağlantılar nereden geldiğinizi bildirmemeli |

### Uluslararası

| Konu | CC Switch 4.0.60 | CC Switch Privacy | Neden |
|---|---|---|---|
| **Bulut eşitlemedeki Çin depolama hizmetleri** | Jianguoyun, Alibaba Cloud OSS, Tencent Cloud COS, Huawei Cloud OBS | **Dördü de silindi.** Nextcloud, Synology, AWS S3, Cloudflare R2, MinIO ve özel sunucular kaldı | Ayarlarınız ve anahtarlarınız Çin'deki depolamaya yönlendirilmemeli |
| **Arayüz dilleri** | 8 | 12 | İspanyolca, Fransızca, Brezilya Portekizcesi ve Hong Kong Çincesi eklendi; Tayvan metni düzeltildi |
| **İç hata iletileri** | Çoğunlukla Basitleştirilmiş Çince | İngilizce; Tayvan ve Hong Kong için Geleneksel Çince | Anlaşılmayan bir hata işe yaramaz |
| **Çin anakarasındaki hizmetler** | En başta listelenir | Tek bir anahtarla gizli, başlıcaları: Alibaba Cloud Bailian (Qwen), StepFun, LongCat, Volcengine, Baidu Qianfan, Tencent, iFlytek ile Kimi, Zhipu ve MiniMax'in anakara siteleri | Yurt dışındaki çoğu kullanıcı bunları kullanamaz |
| **Başta gösterilen araçlar** | WorkBuddy, CodeBuddy, Qoder, Kimi Code ve ZCode dahil 19 aracın tümü | Yaygın 7 araç; kalanlar siz açana kadar kapalı | Çin dışındaki çoğu kullanıcının gerek duyduğunu göstermek |
| **WorkBuddy ve Qoder sürümü** | Arayüz Çinceyse Çin sürümü | Her dilde uluslararası sürüm | Dil, nerede yaşadığınızı göstermez |

MIT · [LICENSE](../../LICENSE) · Copyright (c) 2025 Jason Young and contributors
