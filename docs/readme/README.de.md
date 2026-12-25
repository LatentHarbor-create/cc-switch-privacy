# CC Switch Privacy

[<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ec-1f1e7.png" width="16" height="16" alt=""> English](../../README.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ea-1f1f8.png" width="16" height="16" alt=""> Español](README.es.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1eb-1f1f7.png" width="16" height="16" alt=""> Français](README.fr.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e7-1f1f7.png" width="16" height="16" alt=""> Português (Brasil)](README.pt.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f7-1f1fa.png" width="16" height="16" alt=""> Русский](README.ru.md) · **<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e9-1f1ea.png" width="16" height="16" alt=""> Deutsch** · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ef-1f1f5.png" width="16" height="16" alt=""> 日本語](README.ja.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f9-1f1f7.png" width="16" height="16" alt=""> Türkçe](README.tr.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f0-1f1f7.png" width="16" height="16" alt=""> 한국어](README.ko.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f9-1f1fc.png" width="16" height="16" alt=""> 繁體中文（台灣）](../../README_ZH-TW.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ed-1f1f0.png" width="16" height="16" alt=""> 繁體中文（香港）](README.zh-HK.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e8-1f1f3.png" width="16" height="16" alt=""> 简体中文](README.zh.md)

Eine Desktop-App, um Anbieter, MCP-Server, Skills und Nutzung von Claude Code, Codex, Gemini CLI und weiteren KI-Programmierwerkzeugen zu verwalten. Sie ist ein inoffizieller Fork von [CC Switch](https://github.com/farion1231/cc-switch) für alle, die Datenschutz, keine Werbung und eine auch außerhalb Chinas gut nutzbare Oberfläche möchten.

- **Datenschutz.** Eine neue Installation geht nicht ohne Ihre Aufforderung online, gespeicherte Schlüssel werden verschlüsselt, und Funktionen, die mehr als nötig lesen oder aufzeichnen, sind standardmäßig aus.
- **Keine Werbung.** Gesponserte Zwischenanbieter, Empfehlungslinks und Tracking-Parameter sind entfernt. Jeden Anbieter können Sie weiterhin selbst hinzufügen.
- **International, ohne die Voreinstellungen für China.** Chinesische Cloud-Speicher sind aus der Synchronisierung gelöscht, andere Dienste vom chinesischen Festland bleiben verborgen, bis Sie sie einschalten, und die Oberfläche gibt es in zwölf Sprachen mit übersetzten Fehlermeldungen.

**[Herunterladen](https://github.com/LatentHarbor-create/cc-switch-privacy/releases/latest)** — Installationsprogramm mit optionaler automatischer Aktualisierung oder portable Version für Windows 10 und 11 (64 Bit) · [Details zum Datenschutz](../../PRIVACY.md) (English)

Bisher gibt es nur eine fertige Version für Windows; eine Version für macOS folgt später.

- **Installationsprogramm** (`.exe`): installiert nur für Ihr Benutzerkonto, ohne Administratorrechte. Automatische Updates sind aus; einschalten können Sie sie unter **Einstellungen > Über**. Sie werden im Hintergrund geladen, mit dem Signaturschlüssel dieses Projekts geprüft und erst nach Ihrer Zustimmung installiert.
- **Portable Version** (`.zip`): in einen eigenen Ordner entpacken und `cc-switch.exe` starten. Zum Aktualisieren unter **Einstellungen > Über** nach Updates suchen und die Dateien durch die neuen ersetzen.

Beide nutzen dieselben Einstellungen im Benutzerordner unter `.cc-switch-privacy`; beim Deinstallieren bleiben sie erhalten. Keine der beiden Versionen hat eine Codesignatur, daher kann Windows SmartScreen beim ersten Start warnen. Vergleichen Sie vorher den SHA-256-Wert mit dem auf der Release-Seite. Führen Sie die App nicht gleichzeitig mit dem offiziellen CC Switch aus, da beide dieselben Werkzeugeinstellungen ändern.

## Was geändert wurde und warum

Vergleich mit CC Switch 4.0.60, der Version, auf der dieser Fork beruht.

### Datenschutz

| Punkt | CC Switch 4.0.60 | CC Switch Privacy | Warum |
|---|---|---|---|
| **Telemetrie** | Keine | Keine | War schon gut und bleibt so |
| **Verbindungen beim Start** | Sucht nach Updates und gleicht Modellpreise ab | Keine bei einer neuen Installation | Das Öffnen einer App soll niemandem verraten, dass Sie sie nutzen |
| **Gespeicherte API-Schlüssel** | Klartext in der lokalen Datenbank | AES-256-GCM, Schlüssel im Schlüsselbund des Systems | Eine kopierte Datei soll Ihre Schlüssel nicht preisgeben |
| **Cloud-Synchronisierung** | Verschlüsselung optional | Verschlüsselung und HTTPS Pflicht | Schlüssel dürfen nicht lesbar auf einen Server gelangen |
| **Auslesen lokaler Gesprächsprotokolle** | An, alle 10 Minuten | Aus | Statistiken sind freiwillig, das Auslesen also auch |
| **Aufzeichnung gerouteter Anfragen** | An | Aus | Kein Verlauf, um den niemand gebeten hat |
| **Beim Start gelesene Werkzeugeinstellungen** | Auch von Werkzeugen, die Sie nicht nutzen | Nur eingeschaltete (anfangs 7) | Nur lesen, was nötig ist |
| **Lokaler Proxy für andere Geräte** | Erlaubt, wenn er im Netzwerk lauscht | Braucht zusätzlich einen Schalter, der standardmäßig aus ist | Der Proxy fügt Anfragen Ihre Schlüssel hinzu |

### Keine Werbung

| Punkt | CC Switch 4.0.60 | CC Switch Privacy | Warum |
|---|---|---|---|
| **Als Partner markierte Vorlagen** | 51 | 0 | Die Wahl des Anbieters soll keine Werbung enthalten |
| **Vorlagen für Claude Code** | 151 | 72 | Kleine Zwischenanbieter entfernt; Modellhersteller, Clouds und große Plattformen wie OpenRouter bleiben |
| **Links mit Empfehlungs- oder Tracking-Codes** | Mehr als 400 | 0 | Links sollen nicht melden, woher Sie kommen |

### International

| Punkt | CC Switch 4.0.60 | CC Switch Privacy | Warum |
|---|---|---|---|
| **Chinesische Speicher in der Cloud-Synchronisierung** | Jianguoyun, Alibaba Cloud OSS, Tencent Cloud COS, Huawei Cloud OBS | **Alle vier gelöscht.** Es bleiben Nextcloud, Synology, AWS S3, Cloudflare R2, MinIO und eigene Server | Ihre Einstellungen und Schlüssel sollen nicht zu Speichern in China gelenkt werden |
| **Sprachen der Oberfläche** | 8 | 12 | Neu: Spanisch, Französisch, brasilianisches Portugiesisch und Chinesisch für Hongkong; Taiwan-Fassung überarbeitet |
| **Interne Fehlermeldungen** | Überwiegend vereinfachtes Chinesisch | Englisch, für Taiwan und Hongkong traditionelles Chinesisch | Fehler helfen nur, wenn man sie versteht |
| **Dienste vom chinesischen Festland** | Stehen an erster Stelle | Hinter einem Schalter verborgen, unter anderem: Alibaba Cloud Bailian (Qwen), StepFun, LongCat, Volcengine, Baidu Qianfan, Tencent, iFlytek und die Festland-Seiten von Kimi, Zhipu und MiniMax | Die meisten Nutzer im Ausland können sie nicht verwenden |
| **Anfangs angezeigte Werkzeuge** | Alle 19, darunter WorkBuddy, CodeBuddy, Qoder, Kimi Code und ZCode | 7 verbreitete; der Rest ist aus, bis Sie ihn einschalten | Zeigen, was die meisten außerhalb Chinas brauchen |
| **Edition von WorkBuddy und Qoder** | China-Edition bei chinesischer Oberfläche | Internationale Edition in jeder Sprache | Die Sprache sagt nicht, wo Sie wohnen |

MIT · [LICENSE](../../LICENSE) · Copyright (c) 2025 Jason Young and contributors
