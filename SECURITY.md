# Security

Please report vulnerabilities privately through [GitHub Security Advisories](https://github.com/LatentHarbor-create/cc-switch-privacy/security/advisories/new), not in a public issue. Include the version, the operating system and steps to reproduce. Never paste a real API key or token.

Only the latest release gets fixes.

**In scope**

- Anything that lets an untrusted source (a `ccswitchprivacy://` link, cloud sync data, a provider's response, another device or a web page) read credentials, change a tool's configuration or run commands
- Credentials that end up in logs, in the database without encryption, or in a request to the wrong host
- A network connection that [PRIVACY.md](PRIVACY.md) does not list

**Out of scope**

- Programs that already run under your own user account; [PRIVACY.md](PRIVACY.md) explains why encryption does not stop them
- Problems that also exist in [CC Switch](https://github.com/farion1231/cc-switch/security): please report those there as well, since most of the code comes from it
