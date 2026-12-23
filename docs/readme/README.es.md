# CC Switch Privacy

[English](../../README.md) · **Español** · [Français](README.fr.md) · [Português (Brasil)](README.pt.md) · [Русский](README.ru.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [Türkçe](README.tr.md) · [한국어](README.ko.md) · [繁體中文（台灣）](../../README_ZH-TW.md) · [繁體中文（香港）](README.zh-HK.md) · [简体中文](README.zh.md)

Una sola aplicación de escritorio para gestionar proveedores, servidores MCP, skills y uso de Claude Code, Codex, Gemini CLI y otras herramientas de programación con IA. Es una bifurcación no oficial de [CC Switch](https://github.com/farion1231/cc-switch) para quienes quieren privacidad, cero publicidad y una interfaz pensada para usarse fuera de China.

- **Privacidad.** Una instalación nueva no se conecta a Internet hasta que lo pides, las claves guardadas se cifran y las funciones que leen o registran más de lo necesario vienen desactivadas.
- **Sin publicidad.** Se han eliminado los intermediarios patrocinados, los enlaces de referidos y los parámetros de seguimiento. Puedes añadir cualquier proveedor por tu cuenta.
- **Internacional, sin los valores pensados para China.** Los servicios chinos de almacenamiento se han eliminado de la sincronización, otros servicios de China continental quedan ocultos hasta que los actives, y la interfaz está en doce idiomas con mensajes de error traducidos.

**[Descargar](https://github.com/LatentHarbor-create/cc-switch-privacy/releases)** — Versión portátil para Windows 10 y 11 de 64 bits · [Detalles de privacidad](../../PRIVACY.md) (English)

## Qué ha cambiado y por qué

Comparación con CC Switch 4.0.60, la versión en la que se basa esta bifurcación.

### Privacidad

| Elemento | CC Switch 4.0.60 | CC Switch Privacy | Motivo |
|---|---|---|---|
| **Telemetría** | Ninguna | Ninguna | Ya estaba bien; se mantiene así |
| **Conexiones al iniciar** | Busca actualizaciones y sincroniza precios de modelos | Ninguna en una instalación nueva | Abrir una aplicación no debería revelar que la usas |
| **Claves de API guardadas** | Texto sin cifrar en la base de datos local | AES-256-GCM, con la clave en el llavero del sistema | Un archivo copiado no debe revelar tus claves |
| **Sincronización en la nube** | Cifrado opcional | Cifrado y HTTPS obligatorios | Las claves no deben llegar legibles a un servidor |
| **Lectura de registros de conversaciones locales** | Activada, cada 10 minutos | Desactivada | Las estadísticas son opcionales, y leerlas también |
| **Registro de solicitudes enrutadas** | Activado | Desactivado | No guardar un historial que nadie pidió |
| **Ajustes de herramientas leídos al iniciar** | También los de herramientas que no usas | Solo las que actives (7 al principio) | Leer solo lo necesario |
| **Proxy local desde otros dispositivos** | Permitido si escucha en la red | Requiere además un interruptor, desactivado de inicio | El proxy añade tus claves a las solicitudes |

### Sin publicidad

| Elemento | CC Switch 4.0.60 | CC Switch Privacy | Motivo |
|---|---|---|---|
| **Ajustes predefinidos marcados como socios** | 51 | 0 | Elegir proveedor no debería incluir publicidad |
| **Ajustes predefinidos para Claude Code** | 151 | 72 | Sin intermediarios pequeños; siguen los fabricantes, las nubes y plataformas grandes como OpenRouter |
| **Enlaces con códigos de referido o seguimiento** | Más de 400 | 0 | Un enlace no debe informar de dónde vienes |

### Internacional

| Elemento | CC Switch 4.0.60 | CC Switch Privacy | Motivo |
|---|---|---|---|
| **Almacenamiento chino en la sincronización** | Jianguoyun, Alibaba Cloud OSS, Tencent Cloud COS, Huawei Cloud OBS | **Los cuatro eliminados.** Quedan Nextcloud, Synology, AWS S3, Cloudflare R2, MinIO y servidores propios | Tus ajustes y claves no deben dirigirse a un almacenamiento en China |
| **Idiomas de la interfaz** | 8 | 12 | Se añaden español, francés, portugués de Brasil y chino de Hong Kong; se revisa el de Taiwán |
| **Mensajes de error internos** | En su mayoría en chino simplificado | En inglés, o en chino tradicional para Taiwán y Hong Kong | Un error solo sirve si se entiende |
| **Servicios de China continental** | Aparecen primero | Ocultos tras un interruptor, entre otros: Alibaba Cloud Bailian (Qwen), StepFun, LongCat, Volcengine, Baidu Qianfan, Tencent, iFlytek y los sitios continentales de Kimi, Zhipu y MiniMax | La mayoría de usuarios de fuera no puede usarlos |
| **Herramientas visibles al principio** | Las 19, incluidas WorkBuddy, CodeBuddy, Qoder, Kimi Code y ZCode | 7 muy usadas; el resto, desactivadas hasta que las actives | Mostrar lo que necesita la mayoría fuera de China |
| **Edición de WorkBuddy y Qoder** | La china si la interfaz está en chino | La internacional en todos los idiomas | El idioma no indica dónde vives |

MIT · [LICENSE](../../LICENSE) · Copyright (c) 2025 Jason Young and contributors
