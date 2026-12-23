# CC Switch Privacy

[<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ec-1f1e7.png" width="16" height="16" alt=""> English](../../README.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ea-1f1f8.png" width="16" height="16" alt=""> Español](README.es.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1eb-1f1f7.png" width="16" height="16" alt=""> Français](README.fr.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e7-1f1f7.png" width="16" height="16" alt=""> Português (Brasil)](README.pt.md) · **<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f7-1f1fa.png" width="16" height="16" alt=""> Русский** · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e9-1f1ea.png" width="16" height="16" alt=""> Deutsch](README.de.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ef-1f1f5.png" width="16" height="16" alt=""> 日本語](README.ja.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f9-1f1f7.png" width="16" height="16" alt=""> Türkçe](README.tr.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f0-1f1f7.png" width="16" height="16" alt=""> 한국어](README.ko.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f9-1f1fc.png" width="16" height="16" alt=""> 繁體中文（台灣）](../../README_ZH-TW.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ed-1f1f0.png" width="16" height="16" alt=""> 繁體中文（香港）](README.zh-HK.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e8-1f1f3.png" width="16" height="16" alt=""> 简体中文](README.zh.md)

Одно настольное приложение для управления провайдерами, MCP-серверами, навыками и расходом в Claude Code, Codex, Gemini CLI и других инструментах программирования с ИИ. Это неофициальный форк [CC Switch](https://github.com/farion1231/cc-switch) для тех, кому нужны конфиденциальность, отсутствие рекламы и удобный интерфейс за пределами Китая.

- **Конфиденциальность.** После установки приложение не выходит в сеть без вашей команды, сохранённые ключи шифруются, а функции, которые читают или записывают лишнее, по умолчанию выключены.
- **Без рекламы.** Спонсорские посредники, реферальные ссылки и параметры отслеживания удалены. Любого провайдера можно добавить вручную.
- **Международная версия без китайских настроек по умолчанию.** Китайские облачные хранилища удалены из синхронизации, остальные сервисы материкового Китая скрыты, пока вы их не включите, а интерфейс доступен на двенадцати языках с переведёнными сообщениями об ошибках.

**[Скачать](https://github.com/LatentHarbor-create/cc-switch-privacy/releases)** — Портативная версия для 64-разрядных Windows 10 и 11 · [Подробнее о конфиденциальности](../../PRIVACY.md) (English)

Пока собрана только версия для Windows; версия для macOS появится позже.

## Что изменено и почему

Сравнение с CC Switch 4.0.60 — версией, на которой основан этот форк.

### Конфиденциальность

| Пункт | CC Switch 4.0.60 | CC Switch Privacy | Почему |
|---|---|---|---|
| **Телеметрия** | Нет | Нет | Уже было хорошо; оставлено как есть |
| **Подключения при запуске** | Проверка обновлений, синхронизация цен моделей | Нет после новой установки | Запуск приложения не должен никому сообщать, что вы им пользуетесь |
| **Сохранённые API-ключи** | Открытым текстом в локальной базе | AES-256-GCM, ключ в системном хранилище | Скопированный файл не должен выдавать ключи |
| **Облачная синхронизация** | Шифрование по желанию | Шифрование и HTTPS обязательны | Ключи не должны попадать на сервер в читаемом виде |
| **Чтение локальных журналов бесед** | Включено, каждые 10 минут | Выключено | Статистика необязательна, и чтение журналов тоже |
| **Журнал маршрутизируемых запросов** | Включён | Выключен | Не хранить историю, о которой не просили |
| **Настройки инструментов, читаемые при запуске** | В том числе тех, которыми вы не пользуетесь | Только включённые вами (сначала 7) | Читать только необходимое |
| **Доступ к локальному прокси с других устройств** | Разрешён, если прокси слушает сеть | Нужен ещё отдельный переключатель, по умолчанию выключен | Прокси добавляет к запросам ваши ключи |

### Без рекламы

| Пункт | CC Switch 4.0.60 | CC Switch Privacy | Почему |
|---|---|---|---|
| **Шаблоны с пометкой партнёра** | 51 | 0 | В выборе провайдера не должно быть рекламы |
| **Шаблоны для Claude Code** | 151 | 72 | Мелкие посредники удалены; разработчики моделей, облака и крупные платформы вроде OpenRouter остались |
| **Ссылки с реферальными кодами или метками** | Более 400 | 0 | Ссылка не должна сообщать, откуда вы пришли |

### Международная версия

| Пункт | CC Switch 4.0.60 | CC Switch Privacy | Почему |
|---|---|---|---|
| **Китайские хранилища в облачной синхронизации** | Jianguoyun, Alibaba Cloud OSS, Tencent Cloud COS, Huawei Cloud OBS | **Все четыре удалены.** Остались Nextcloud, Synology, AWS S3, Cloudflare R2, MinIO и свои серверы | Настройки и ключи не должны направляться в хранилища в Китае |
| **Языки интерфейса** | 8 | 12 | Добавлены испанский, французский, бразильский португальский и китайский для Гонконга; тайваньский вариант исправлен |
| **Внутренние сообщения об ошибках** | В основном на упрощённом китайском | На английском или на традиционном китайском для Тайваня и Гонконга | Ошибка полезна, только если она понятна |
| **Сервисы материкового Китая** | Показаны первыми | Скрыты одним переключателем, среди прочих: Alibaba Cloud Bailian (Qwen), StepFun, LongCat, Volcengine, Baidu Qianfan, Tencent, iFlytek и материковые сайты Kimi, Zhipu и MiniMax | Большинство пользователей за рубежом не может ими пользоваться |
| **Инструменты, показанные сначала** | Все 19, включая WorkBuddy, CodeBuddy, Qoder, Kimi Code и ZCode | 7 распространённых; остальные выключены, пока вы их не включите | Показывать то, что нужно большинству за пределами Китая |
| **Редакция WorkBuddy и Qoder** | Китайская при китайском интерфейсе | Международная на всех языках | Язык не говорит о том, где вы живёте |

MIT · [LICENSE](../../LICENSE) · Copyright (c) 2025 Jason Young and contributors
