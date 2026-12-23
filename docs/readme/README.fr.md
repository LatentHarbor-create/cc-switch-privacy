# CC Switch Privacy

[English](../../README.md) · [Español](README.es.md) · **Français** · [Português (Brasil)](README.pt.md) · [Русский](README.ru.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [繁體中文（台灣）](../../README_ZH-TW.md) · [繁體中文（香港）](README.zh-HK.md) · [简体中文](README.zh.md)

Une seule application de bureau pour gérer les fournisseurs, les serveurs MCP, les skills et la consommation de Claude Code, Codex, Gemini CLI et d'autres outils de programmation par IA. C'est un fork non officiel de [CC Switch](https://github.com/farion1231/cc-switch) pour ceux qui veulent de la confidentialité, aucune publicité et une interface adaptée hors de Chine.

- **Confidentialité.** Une nouvelle installation ne se connecte pas sans votre demande, les clés enregistrées sont chiffrées et les fonctions qui lisent ou enregistrent plus que nécessaire sont désactivées par défaut.
- **Sans publicité.** Les relais sponsorisés, liens de parrainage et paramètres de suivi ont disparu. Vous pouvez toujours ajouter n'importe quel fournisseur.
- **International.** Douze langues, des messages d'erreur traduits et des réglages par défaut adaptés au monde entier.

**[Télécharger](https://github.com/LatentHarbor-create/cc-switch-privacy/releases)** — Version portable pour Windows 10 et 11 64 bits · [Détails sur la confidentialité](../../PRIVACY.md) (English)

## Ce qui a changé, et pourquoi

Comparaison avec CC Switch 4.0.60, la version sur laquelle ce fork est basé.

### Confidentialité

| Élément | CC Switch 4.0.60 | CC Switch Privacy 0.1.0 | Pourquoi |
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

| Élément | CC Switch 4.0.60 | CC Switch Privacy 0.1.0 | Pourquoi |
|---|---|---|---|
| **Préréglages marqués partenaires** | 51 | 0 | Le choix d'un fournisseur ne doit pas contenir de publicité |
| **Préréglages pour Claude Code** | 151 | 72 | Petits relais retirés ; éditeurs de modèles, clouds et grandes plateformes comme OpenRouter conservés |
| **Liens avec code de parrainage ou de suivi** | Plus de 400 | 0 | Un lien ne doit pas signaler d'où vous venez |

### International

| Élément | CC Switch 4.0.60 | CC Switch Privacy 0.1.0 | Pourquoi |
|---|---|---|---|
| **Langues de l'interface** | 8 | 12 | Ajout de l'espagnol, du français, du portugais du Brésil et du chinois de Hong Kong ; chinois de Taïwan révisé |
| **Messages d'erreur internes** | Surtout en chinois simplifié | En anglais, ou en chinois traditionnel pour Taïwan et Hong Kong | Une erreur n'est utile que si on la comprend |
| **Services de Chine continentale** | Affichés en premier | Masqués derrière un réglage | La plupart des utilisateurs à l'étranger ne peuvent pas s'en servir |
| **Édition de WorkBuddy et Qoder** | Chinoise si l'interface est en chinois | Internationale dans toutes les langues | La langue ne dit pas où vous vivez |

MIT · [LICENSE](../../LICENSE) · Copyright (c) 2025 Jason Young and contributors
