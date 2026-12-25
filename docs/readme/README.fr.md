# CC Switch Privacy

[<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ec-1f1e7.png" width="16" height="16" alt=""> English](../../README.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ea-1f1f8.png" width="16" height="16" alt=""> Español](README.es.md) · **<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1eb-1f1f7.png" width="16" height="16" alt=""> Français** · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e7-1f1f7.png" width="16" height="16" alt=""> Português (Brasil)](README.pt.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f7-1f1fa.png" width="16" height="16" alt=""> Русский](README.ru.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e9-1f1ea.png" width="16" height="16" alt=""> Deutsch](README.de.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ef-1f1f5.png" width="16" height="16" alt=""> 日本語](README.ja.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f9-1f1f7.png" width="16" height="16" alt=""> Türkçe](README.tr.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f0-1f1f7.png" width="16" height="16" alt=""> 한국어](README.ko.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1f9-1f1fc.png" width="16" height="16" alt=""> 繁體中文（台灣）](../../README_ZH-TW.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1ed-1f1f0.png" width="16" height="16" alt=""> 繁體中文（香港）](README.zh-HK.md) · [<img src="https://github.githubassets.com/images/icons/emoji/unicode/1f1e8-1f1f3.png" width="16" height="16" alt=""> 简体中文](README.zh.md)

Une seule application de bureau pour gérer les fournisseurs, les serveurs MCP, les skills et la consommation de Claude Code, Codex, Gemini CLI et d'autres outils de programmation par IA. C'est un fork non officiel de [CC Switch](https://github.com/farion1231/cc-switch) pour ceux qui veulent de la confidentialité, aucune publicité et une interface adaptée hors de Chine.

- **Confidentialité.** Une nouvelle installation ne se connecte pas sans votre demande, les clés enregistrées sont chiffrées et les fonctions qui lisent ou enregistrent plus que nécessaire sont désactivées par défaut.
- **Sans publicité.** Les relais sponsorisés, liens de parrainage et paramètres de suivi ont disparu. Vous pouvez toujours ajouter n'importe quel fournisseur.
- **International, sans les réglages pensés pour la Chine.** Les services chinois de stockage sont supprimés de la synchronisation, les autres services de Chine continentale restent masqués tant que vous ne les activez pas, et l'interface existe en douze langues avec des messages d'erreur traduits.

**[Télécharger](https://github.com/LatentHarbor-create/cc-switch-privacy/releases/latest)** — Installateur avec mise à jour automatique facultative, ou version portable, pour Windows 10 et 11 64 bits · [Détails sur la confidentialité](../../PRIVACY.md) (English)

Pour l'instant, seule la version Windows est compilée ; une version macOS suivra.

- **Installateur** (`.exe`): s'installe pour votre compte seulement, sans droits d'administrateur. Les mises à jour automatiques sont désactivées ; activez-les dans **Paramètres > À propos**. Elles se téléchargent en arrière-plan, sont vérifiées avec la clé de signature de ce projet et demandent votre accord avant l'installation.
- **Version portable** (`.zip`): extrayez-la dans un dossier à part et lancez `cc-switch.exe`. Pour la mettre à jour, recherchez les mises à jour dans **Paramètres > À propos** et remplacez les fichiers par les nouveaux.

Les deux utilisent les mêmes réglages, conservés dans `.cc-switch-privacy` dans votre dossier utilisateur ; la désinstallation les garde. Aucune n'a de signature de code : Windows SmartScreen peut donc afficher un avertissement au premier lancement. Comparez d'abord le SHA-256 avec celui de la page de la version. N'utilisez pas l'application en même temps que le CC Switch officiel : les deux modifient les mêmes réglages d'outils.

## Ce qui a changé, et pourquoi

Comparaison avec CC Switch 4.0.60, la version sur laquelle ce fork est basé.

### Confidentialité

| Élément | CC Switch 4.0.60 | CC Switch Privacy | Pourquoi |
|---|---|---|---|
| **Télémétrie** | Aucune | Aucune | Déjà satisfaisant ; inchangé |
| **Connexions au démarrage** | Recherche de mises à jour, synchronisation des prix des modèles | Aucune sur une nouvelle installation | Ouvrir une application ne doit pas révéler que vous l'utilisez |
| **Clés d'API enregistrées** | En clair dans la base de données locale | AES-256-GCM, clé dans le trousseau du système | Un fichier copié ne doit pas livrer vos clés |
| **Synchronisation cloud** | Chiffrement facultatif | Chiffrement et HTTPS obligatoires | Les clés ne doivent pas arriver lisibles sur un serveur |
| **Lecture des journaux de conversation locaux** | Activée, toutes les 10 minutes | Désactivée | Les statistiques sont facultatives, leur lecture aussi |
| **Historique des requêtes routées** | Activé | Désactivé | Ne garder aucun historique non demandé |
| **Réglages d'outils lus au démarrage** | Y compris ceux d'outils que vous n'utilisez pas | Seulement ceux que vous activez (7 au départ) | Ne lire que le nécessaire |
| **Proxy local depuis d'autres appareils** | Autorisé s'il écoute sur le réseau | Exige aussi un réglage distinct, désactivé par défaut | Le proxy ajoute vos clés aux requêtes |

### Sans publicité

| Élément | CC Switch 4.0.60 | CC Switch Privacy | Pourquoi |
|---|---|---|---|
| **Préréglages marqués partenaires** | 51 | 0 | Le choix d'un fournisseur ne doit pas contenir de publicité |
| **Préréglages pour Claude Code** | 151 | 72 | Petits relais retirés ; éditeurs de modèles, clouds et grandes plateformes comme OpenRouter conservés |
| **Liens avec code de parrainage ou de suivi** | Plus de 400 | 0 | Un lien ne doit pas signaler d'où vous venez |

### International

| Élément | CC Switch 4.0.60 | CC Switch Privacy | Pourquoi |
|---|---|---|---|
| **Stockage chinois dans la synchronisation** | Jianguoyun, Alibaba Cloud OSS, Tencent Cloud COS, Huawei Cloud OBS | **Les quatre supprimés.** Restent Nextcloud, Synology, AWS S3, Cloudflare R2, MinIO et les serveurs personnalisés | Vos réglages et vos clés ne doivent pas être orientés vers un stockage en Chine |
| **Langues de l'interface** | 8 | 12 | Ajout de l'espagnol, du français, du portugais du Brésil et du chinois de Hong Kong ; chinois de Taïwan révisé |
| **Messages d'erreur internes** | Surtout en chinois simplifié | En anglais, ou en chinois traditionnel pour Taïwan et Hong Kong | Une erreur n'est utile que si on la comprend |
| **Services de Chine continentale** | Affichés en premier | Masqués derrière un réglage, entre autres : Alibaba Cloud Bailian (Qwen), StepFun, LongCat, Volcengine, Baidu Qianfan, Tencent, iFlytek et les sites continentaux de Kimi, Zhipu et MiniMax | La plupart des utilisateurs à l'étranger ne peuvent pas s'en servir |
| **Outils affichés au départ** | Les 19, dont WorkBuddy, CodeBuddy, Qoder, Kimi Code et ZCode | 7 outils courants ; les autres sont désactivés jusqu'à ce que vous les activiez | Montrer ce dont la plupart ont besoin hors de Chine |
| **Édition de WorkBuddy et Qoder** | Chinoise si l'interface est en chinois | Internationale dans toutes les langues | La langue ne dit pas où vous vivez |

MIT · [LICENSE](../../LICENSE) · Copyright (c) 2025 Jason Young and contributors
