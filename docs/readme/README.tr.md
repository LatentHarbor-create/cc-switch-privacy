# CC Switch Privacy

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Português (Brasil)](README.pt.md) · [Русский](README.ru.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · **Türkçe** · [한국어](README.ko.md) · [繁體中文（台灣）](../../README_ZH-TW.md) · [繁體中文（香港）](README.zh-HK.md) · [简体中文](README.zh.md)

Claude Code, Codex, Gemini CLI ve diğer yapay zekâ kodlama araçlarının sağlayıcılarını, MCP sunucularını, becerilerini ve kullanımını yöneten tek bir masaüstü uygulaması. Gizlilik, reklamsızlık ve Çin dışında da rahat kullanılan bir arayüz isteyenler için [CC Switch](https://github.com/farion1231/cc-switch) projesinin resmî olmayan bir çatalıdır.

- **Gizlilik.** Yeni kurulumda siz istemeden bağlantı kurulmaz, kayıtlı anahtarlar şifrelenir, gerekenden fazlasını okuyan veya kaydeden özellikler varsayılan olarak kapalıdır.
- **Reklamsız.** Sponsorlu aracılar, yönlendirme bağlantıları ve izleme parametreleri kaldırıldı. İstediğiniz sağlayıcıyı yine kendiniz ekleyebilirsiniz.
- **Uluslararası.** On iki dil, çevrilmiş hata iletileri ve dünyanın her yerindeki kullanıcılara uygun varsayılanlar.

**[İndir](https://github.com/LatentHarbor-create/cc-switch-privacy/releases)** — 64 bit Windows 10 ve 11 için taşınabilir sürüm · [Gizlilik ayrıntıları](../../PRIVACY.md) (English)

## Neler değişti ve neden

Bu çatalın temel aldığı CC Switch 4.0.60 sürümüyle karşılaştırma.

### Gizlilik

| Konu | CC Switch 4.0.60 | CC Switch Privacy 0.1.0 | Neden |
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

| Konu | CC Switch 4.0.60 | CC Switch Privacy 0.1.0 | Neden |
|---|---|---|---|
| **Ortak olarak işaretli ön ayarlar** | 51 | 0 | Sağlayıcı seçiminde reklam olmamalı |
| **Claude Code ön ayarları** | 151 | 72 | Küçük aracılar çıkarıldı; model üreticileri, bulutlar ve OpenRouter gibi büyük platformlar kaldı |
| **Yönlendirme veya izleme kodlu bağlantılar** | 400'den fazla | 0 | Bağlantılar nereden geldiğinizi bildirmemeli |

### Uluslararası

| Konu | CC Switch 4.0.60 | CC Switch Privacy 0.1.0 | Neden |
|---|---|---|---|
| **Arayüz dilleri** | 8 | 12 | İspanyolca, Fransızca, Brezilya Portekizcesi ve Hong Kong Çincesi eklendi; Tayvan metni düzeltildi |
| **İç hata iletileri** | Çoğunlukla Basitleştirilmiş Çince | İngilizce; Tayvan ve Hong Kong için Geleneksel Çince | Anlaşılmayan bir hata işe yaramaz |
| **Çin anakarasındaki hizmetler** | En başta listelenir | Tek bir anahtarla gizli | Yurt dışındaki çoğu kullanıcı bunları kullanamaz |
| **WorkBuddy ve Qoder sürümü** | Arayüz Çinceyse Çin sürümü | Her dilde uluslararası sürüm | Dil, nerede yaşadığınızı göstermez |

MIT · [LICENSE](../../LICENSE) · Copyright (c) 2025 Jason Young and contributors
