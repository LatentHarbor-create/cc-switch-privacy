# CC Switch Privacy

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · **Português (Brasil)** · [Русский](README.ru.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [繁體中文（台灣）](../../README_ZH-TW.md) · [繁體中文（香港）](README.zh-HK.md) · [简体中文](README.zh.md)

Um único aplicativo de desktop para gerenciar provedores, servidores MCP, skills e uso do Claude Code, Codex, Gemini CLI e outras ferramentas de programação com IA. É um fork não oficial do [CC Switch](https://github.com/farion1231/cc-switch) para quem quer privacidade, nenhuma publicidade e uma interface adequada fora da China.

- **Privacidade.** Uma instalação nova não se conecta à internet até você pedir, as chaves salvas são criptografadas e os recursos que leem ou registram mais do que o necessário vêm desativados.
- **Sem publicidade.** Intermediários patrocinados, links de indicação e parâmetros de rastreamento foram removidos. Você ainda pode adicionar qualquer provedor.
- **Internacional.** Doze idiomas, mensagens de erro traduzidas e padrões adequados a usuários do mundo todo.

**[Baixar](https://github.com/LatentHarbor-create/cc-switch-privacy/releases)** — Versão portátil para Windows 10 e 11 de 64 bits · [Detalhes de privacidade](../../PRIVACY.md) (English)

## O que mudou e por quê

Comparação com o CC Switch 4.0.60, a versão em que este fork se baseia.

### Privacidade

| Item | CC Switch 4.0.60 | CC Switch Privacy 0.1.0 | Motivo |
|---|---|---|---|
| **Telemetria** | Nenhuma | Nenhuma | Já era bom; mantido |
| **Conexões ao iniciar** | Procura atualizações e sincroniza preços de modelos | Nenhuma em uma instalação nova | Abrir um aplicativo não deve revelar que você o usa |
| **Chaves de API salvas** | Texto simples no banco de dados local | AES-256-GCM, com a chave no chaveiro do sistema | Um arquivo copiado não deve entregar suas chaves |
| **Sincronização na nuvem** | Criptografia opcional | Criptografia e HTTPS obrigatórios | As chaves não devem chegar legíveis a um servidor |
| **Leitura dos registros de conversa locais** | Ativada, a cada 10 minutos | Desativada | Estatísticas são opcionais, e lê-las também |
| **Registro de solicitações roteadas** | Ativado | Desativado | Não guardar histórico que ninguém pediu |
| **Configurações de ferramentas lidas ao iniciar** | Também as de ferramentas que você não usa | Só as que você ativar (7 no início) | Ler apenas o necessário |
| **Proxy local a partir de outros dispositivos** | Permitido se escutar na rede | Exige também uma opção separada, desativada por padrão | O proxy adiciona suas chaves às solicitações |

### Sem publicidade

| Item | CC Switch 4.0.60 | CC Switch Privacy 0.1.0 | Motivo |
|---|---|---|---|
| **Predefinições marcadas como parceiras** | 51 | 0 | A escolha do provedor não deve trazer publicidade |
| **Predefinições para o Claude Code** | 151 | 72 | Intermediários pequenos removidos; fabricantes, nuvens e grandes plataformas como o OpenRouter mantidos |
| **Links com códigos de indicação ou rastreamento** | Mais de 400 | 0 | Um link não deve informar de onde você veio |

### Internacional

| Item | CC Switch 4.0.60 | CC Switch Privacy 0.1.0 | Motivo |
|---|---|---|---|
| **Idiomas da interface** | 8 | 12 | Adicionados espanhol, francês, português do Brasil e chinês de Hong Kong; o de Taiwan foi revisado |
| **Mensagens de erro internas** | Na maioria em chinês simplificado | Em inglês, ou chinês tradicional para Taiwan e Hong Kong | Um erro só ajuda se for compreendido |
| **Serviços da China continental** | Listados primeiro | Ocultos atrás de uma opção | A maioria dos usuários de fora não consegue usá-los |
| **Edição do WorkBuddy e do Qoder** | Chinesa se a interface estiver em chinês | Internacional em todos os idiomas | O idioma não diz onde você mora |

MIT · [LICENSE](../../LICENSE) · Copyright (c) 2025 Jason Young and contributors
