//! Encryption at rest for credentials.
//!
//! Provider settings, MCP server settings, sync passwords and saved account tokens are stored
//! as `ccsp:enc:v1:<base64>` (AES-256-GCM). The 256-bit key lives in the system keychain, so a
//! copy of the data folder or of an automatic database backup does not reveal the credentials.
//! This does not protect against programs running as the same user, and command-line tools in
//! direct mode still need the key in plain text in their own configuration files.
//!
//! Rules the callers rely on:
//! - [`open`] returns text without the prefix unchanged, so older plaintext data keeps working.
//! - A value that cannot be decrypted is returned as it is stored and is never overwritten here.
//! - Without a keychain, [`seal`] returns the plaintext and [`status`] says so to the user.
//! - Equal input gives equal output. The database skips writes that change nothing, and a random
//!   nonce would turn every refresh into a write. The nonce is a keyed hash of the content, so
//!   only equality of two values can be observed.

use std::path::Path;
use std::sync::OnceLock;

use base64::{engine::general_purpose::STANDARD as BASE64, Engine as _};
use ring::aead::{Aad, LessSafeKey, Nonce, UnboundKey, AES_256_GCM, NONCE_LEN};
use ring::hmac;
use ring::rand::{SecureRandom, SystemRandom};
use rusqlite::{params, Connection};
use serde::Serialize;
use serde_json::Value;

use crate::error::AppError;

const PREFIX: &str = "ccsp:enc:v1:";
const KEY_LEN: usize = 32;
/// Rows of the `settings` table that hold credentials.
const SEALED_SETTINGS: &[&str] = &[
    "universal_providers",
    "claude_desktop_gateway_token",
    "global_proxy_url",
];

struct Cipher {
    aead: LessSafeKey,
    nonce_key: hmac::Key,
}

impl Cipher {
    fn new(key: &[u8]) -> Option<Self> {
        if key.len() != KEY_LEN {
            return None;
        }
        // Separate keys for encryption and for deriving the nonce.
        let root = hmac::Key::new(hmac::HMAC_SHA256, key);
        let aead_key = hmac::sign(&root, b"cc-switch-privacy aead v1");
        let nonce_key = hmac::sign(&root, b"cc-switch-privacy nonce v1");
        Some(Self {
            aead: LessSafeKey::new(UnboundKey::new(&AES_256_GCM, aead_key.as_ref()).ok()?),
            nonce_key: hmac::Key::new(hmac::HMAC_SHA256, nonce_key.as_ref()),
        })
    }

    fn seal(&self, plain: &str) -> Option<String> {
        let tag = hmac::sign(&self.nonce_key, plain.as_bytes());
        let mut nonce = [0u8; NONCE_LEN];
        nonce.copy_from_slice(&tag.as_ref()[..NONCE_LEN]);
        let mut data = plain.as_bytes().to_vec();
        self.aead
            .seal_in_place_append_tag(
                Nonce::assume_unique_for_key(nonce),
                Aad::from(PREFIX.as_bytes()),
                &mut data,
            )
            .ok()?;
        let mut out = nonce.to_vec();
        out.extend_from_slice(&data);
        Some(format!("{PREFIX}{}", BASE64.encode(out)))
    }

    fn open(&self, sealed: &str) -> Option<String> {
        let mut raw = BASE64.decode(sealed.strip_prefix(PREFIX)?).ok()?;
        if raw.len() < NONCE_LEN {
            return None;
        }
        let mut data = raw.split_off(NONCE_LEN);
        let nonce = Nonce::try_assume_unique_for_key(&raw).ok()?;
        let plain = self
            .aead
            .open_in_place(nonce, Aad::from(PREFIX.as_bytes()), &mut data)
            .ok()?;
        String::from_utf8(plain.to_vec()).ok()
    }
}

/// `None`: no usable keychain (or a test run, which must never touch the real one).
fn cipher() -> Option<&'static Cipher> {
    static CIPHER: OnceLock<Option<Cipher>> = OnceLock::new();
    CIPHER
        .get_or_init(|| {
            if cfg!(test) || std::env::var_os("CC_SWITCH_TEST_HOME").is_some() {
                return None;
            }
            // The Linux backend blocks on D-Bus; keep that off an async worker thread.
            let loaded = std::thread::spawn(load_or_create_key)
                .join()
                .unwrap_or_else(|_| Err("keychain worker panicked".to_string()));
            match loaded {
                Ok(key) => Cipher::new(&key),
                Err(error) => {
                    log::warn!(
                        "[SecretStore] System keychain unavailable, credentials stay in plain text: {error}"
                    );
                    None
                }
            }
        })
        .as_ref()
}

/// Create a key only when the keychain says there is none. When it cannot be read (locked, no
/// permission) that is an error: replacing the key would make existing data unreadable.
fn load_or_create_key() -> Result<Vec<u8>, String> {
    if let Some(stored) = keychain::read()? {
        return decode_key(&stored);
    }
    let mut key = vec![0u8; KEY_LEN];
    SystemRandom::new()
        .fill(&mut key)
        .map_err(|_| "random generator failed".to_string())?;
    let encoded = BASE64.encode(&key);
    keychain::write(&encoded)?;
    // Some backends report success without storing anything.
    if keychain::read()?.as_deref() != Some(encoded.as_str()) {
        return Err("the keychain did not keep the new key".to_string());
    }
    Ok(key)
}

fn decode_key(stored: &str) -> Result<Vec<u8>, String> {
    let key = BASE64
        .decode(stored.trim())
        .map_err(|_| "the stored key is damaged".to_string())?;
    if key.len() == KEY_LEN {
        Ok(key)
    } else {
        Err("the stored key has the wrong length".to_string())
    }
}

#[cfg(target_os = "macos")]
mod keychain {
    use crate::services::skill_repo_tokens::macos;
    const SERVICE: &str = "cc-switch-privacy";
    const ACCOUNT: &str = "data-key-v1";

    pub fn read() -> Result<Option<String>, String> {
        macos::read(SERVICE, ACCOUNT).map_err(|e| e.to_string())
    }
    pub fn write(value: &str) -> Result<(), String> {
        macos::write(SERVICE, ACCOUNT, value).map_err(|e| e.to_string())
    }
}

#[cfg(windows)]
mod keychain {
    use crate::services::skill_repo_tokens::wincred;
    const TARGET: &str = "cc-switch-privacy:data-key-v1";

    pub fn read() -> Result<Option<String>, String> {
        wincred::read(TARGET).map_err(|e| e.to_string())
    }
    pub fn write(value: &str) -> Result<(), String> {
        wincred::write(TARGET, "data-key-v1", value).map_err(|e| e.to_string())
    }
}

#[cfg(target_os = "linux")]
mod keychain {
    use crate::services::agy_account::keychain::linux;
    const SERVICE: &str = "cc-switch-privacy";
    const ACCOUNT: &str = "data-key-v1";

    pub fn read() -> Result<Option<String>, String> {
        linux::read(SERVICE, ACCOUNT, true).map_err(|e| e.to_string())
    }
    pub fn write(value: &str) -> Result<(), String> {
        linux::write(SERVICE, ACCOUNT, value).map_err(|e| e.to_string())
    }
}

#[cfg(not(any(target_os = "macos", target_os = "linux", windows)))]
mod keychain {
    pub fn read() -> Result<Option<String>, String> {
        Err("unsupported platform".to_string())
    }
    pub fn write(_value: &str) -> Result<(), String> {
        Err("unsupported platform".to_string())
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SecretStorageStatus {
    /// Credentials are encrypted with a key from the system keychain.
    pub encrypted: bool,
}

pub fn status() -> SecretStorageStatus {
    SecretStorageStatus {
        encrypted: cipher().is_some(),
    }
}

pub(crate) fn is_sealed(text: &str) -> bool {
    text.starts_with(PREFIX)
}

fn seal_with(cipher: Option<&Cipher>, plain: String) -> String {
    if plain.is_empty() || is_sealed(&plain) {
        return plain;
    }
    match cipher.and_then(|cipher| cipher.seal(&plain)) {
        Some(sealed) => sealed,
        None => plain,
    }
}

fn open_with(cipher: Option<&Cipher>, text: String) -> String {
    if !is_sealed(&text) {
        return text;
    }
    match cipher.and_then(|cipher| cipher.open(&text)) {
        Some(plain) => plain,
        None => {
            log::error!("[SecretStore] A stored credential cannot be decrypted; it was left as is");
            text
        }
    }
}

pub(crate) fn seal(plain: impl Into<String>) -> String {
    seal_with(cipher(), plain.into())
}

pub(crate) fn open(text: impl Into<String>) -> String {
    open_with(cipher(), text.into())
}

/// Secrets inside a provider's `meta`. The rest stays readable because SQL queries use it.
fn map_meta_secrets(meta: &str, change: &dyn Fn(String) -> String) -> Option<String> {
    let mut root: Value = serde_json::from_str(meta).ok()?;
    let mut changed = false;
    let mut apply = |value: &mut Value| {
        if let Value::String(text) = value {
            let next = change(text.clone());
            if next != *text {
                *text = next;
                changed = true;
            }
        }
    };
    if let Some(script) = root.get_mut("usage_script").and_then(Value::as_object_mut) {
        for key in ["apiKey", "accessToken", "accessKeyId", "secretAccessKey"] {
            if let Some(value) = script.get_mut(key) {
                apply(value);
            }
        }
    }
    if let Some(headers) = root
        .pointer_mut("/localProxyRequestOverrides/headers")
        .and_then(Value::as_object_mut)
    {
        headers.values_mut().for_each(&mut apply);
    }
    changed.then(|| root.to_string())
}

pub(crate) fn seal_meta(meta: String) -> String {
    map_meta_secrets(&meta, &|text| seal(text)).unwrap_or(meta)
}

pub(crate) fn open_meta(meta: String) -> String {
    if !meta.contains(PREFIX) {
        return meta;
    }
    map_meta_secrets(&meta, &|text| open(text)).unwrap_or(meta)
}

pub(crate) fn seal_setting(key: &str, value: &str) -> String {
    if SEALED_SETTINGS.contains(&key) {
        seal(value)
    } else {
        value.to_string()
    }
}

type ColumnChange<'a> = &'a dyn Fn(String) -> String;

/// Rewrite every credential column of a database. Returns how many values changed.
fn rewrite_database(
    conn: &Connection,
    whole: ColumnChange<'_>,
    meta: ColumnChange<'_>,
) -> Result<usize, AppError> {
    let mut changed = 0;
    let settings_filter = format!(
        "key IN ({})",
        SEALED_SETTINGS
            .iter()
            .map(|key| format!("'{key}'"))
            .collect::<Vec<_>>()
            .join(", ")
    );
    let columns: [(&str, &str, &str, ColumnChange<'_>); 5] = [
        ("providers", "settings_config", "1", whole),
        ("providers", "meta", "1", meta),
        ("mcp_servers", "server_config", "1", whole),
        ("proxy_live_backup", "original_config", "1", whole),
        ("settings", "value", &settings_filter, whole),
    ];
    for (table, column, filter, change) in columns {
        let exists: bool = conn.query_row(
            "SELECT EXISTS(SELECT 1 FROM pragma_table_info(?1) WHERE name = ?2)",
            params![table, column],
            |row| row.get(0),
        )?;
        if !exists {
            continue;
        }
        let rows = {
            let mut stmt = conn.prepare(&format!(
                "SELECT rowid, {column} FROM {table}
                 WHERE typeof({column}) = 'text' AND {filter}"
            ))?;
            let rows = stmt.query_map([], |row| {
                Ok((row.get::<_, i64>(0)?, row.get::<_, String>(1)?))
            })?;
            rows.collect::<Result<Vec<_>, _>>()?
        };
        for (rowid, text) in rows {
            let next = change(text.clone());
            if next != text {
                conn.execute(
                    &format!("UPDATE {table} SET {column} = ?1 WHERE rowid = ?2"),
                    params![next, rowid],
                )?;
                changed += 1;
            }
        }
    }
    Ok(changed)
}

/// Encrypt whatever is still in plain text: first run, imports, restored backups.
pub(crate) fn seal_database(conn: &Connection) -> Result<usize, AppError> {
    if cipher().is_none() {
        return Ok(0);
    }
    rewrite_database(conn, &|text| seal(text), &|text| seal_meta(text))
}

/// Decrypt in place, for exports and before schema migrations, which read these columns.
pub(crate) fn open_database(conn: &Connection) -> Result<(), AppError> {
    rewrite_database(conn, &|text| open(text), &|text| open_meta(text)).map(|_| ())
}

/// True if any credential is still encrypted, i.e. it could not be decrypted on this computer.
pub(crate) fn has_unreadable(conn: &Connection) -> Result<bool, AppError> {
    let found = std::cell::Cell::new(false);
    let look = |text: String| {
        if text.contains(PREFIX) {
            found.set(true);
        }
        text
    };
    rewrite_database(conn, &look, &look)?;
    Ok(found.get())
}

/// Encrypt the content of a credential file. If the file now on disk is encrypted and cannot be
/// read (for example the keychain was locked at startup), keep a copy before it is replaced.
pub(crate) fn seal_file_content(path: &Path, content: &str) -> std::io::Result<String> {
    if let Ok(current) = std::fs::read_to_string(path) {
        if is_sealed(&current) && is_sealed(&open(current)) {
            let mut copy = path.as_os_str().to_owned();
            copy.push(format!(
                ".unreadable-{}",
                chrono::Utc::now().timestamp_millis()
            ));
            std::fs::copy(path, &copy)?;
        }
    }
    Ok(seal(content))
}

/// Like [`crate::config::atomic_write_private`], with the content encrypted.
pub(crate) fn write_private(path: &Path, content: &[u8]) -> Result<(), AppError> {
    let text = String::from_utf8_lossy(content);
    let sealed = seal_file_content(path, &text).map_err(|e| AppError::io(path, e))?;
    crate::config::atomic_write_private(path, sealed.as_bytes())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn cipher_from(byte: u8) -> Cipher {
        Cipher::new(&[byte; KEY_LEN]).unwrap()
    }

    /// Run by .github/workflows/rust-windows.yml, on a machine that is thrown away afterwards.
    #[test]
    #[ignore = "writes to the real system keychain"]
    fn real_keychain_keeps_the_key() {
        let first = load_or_create_key().unwrap();
        assert_eq!(first.len(), KEY_LEN);
        assert_eq!(load_or_create_key().unwrap(), first);
    }

    #[test]
    fn round_trip_hides_the_plaintext_and_is_stable() {
        let cipher = cipher_from(7);
        let long = "x".repeat(5000);
        for plain in ["sk-secret", "{\"env\":{\"KEY\":\"金鑰\"}}", long.as_str()] {
            let sealed = seal_with(Some(&cipher), plain.to_string());
            assert!(is_sealed(&sealed));
            assert!(!sealed.contains(plain));
            assert_eq!(sealed, seal_with(Some(&cipher), plain.to_string()));
            // Sealing twice must not wrap it again.
            assert_eq!(sealed, seal_with(Some(&cipher), sealed.clone()));
            assert_eq!(open_with(Some(&cipher), sealed), plain);
        }
    }

    #[test]
    fn plaintext_and_empty_values_pass_through() {
        let cipher = cipher_from(7);
        assert_eq!(open_with(Some(&cipher), "sk-old".into()), "sk-old");
        assert_eq!(seal_with(Some(&cipher), String::new()), "");
        assert_eq!(seal_with(None, "sk-old".into()), "sk-old");
    }

    #[test]
    fn wrong_key_or_damage_keeps_the_stored_value() {
        let sealed = seal_with(Some(&cipher_from(1)), "sk-secret".into());
        assert_eq!(open_with(Some(&cipher_from(2)), sealed.clone()), sealed);
        assert_eq!(open_with(None, sealed.clone()), sealed);
        let mut damaged = sealed.clone();
        damaged.truncate(sealed.len() - 4);
        assert_eq!(open_with(Some(&cipher_from(1)), damaged.clone()), damaged);
        for bad in [
            PREFIX.to_string(),
            format!("{PREFIX}AAAA"),
            format!("{PREFIX}?"),
        ] {
            assert_eq!(open_with(Some(&cipher_from(1)), bad.clone()), bad);
        }
    }

    #[test]
    fn stored_key_must_have_the_right_length() {
        assert!(decode_key(&BASE64.encode([1u8; KEY_LEN])).is_ok());
        assert!(decode_key(&BASE64.encode([1u8; 16])).is_err());
        assert!(decode_key("not base64!").is_err());
    }

    #[test]
    fn meta_encrypts_only_credentials() {
        let cipher = cipher_from(3);
        let meta = r#"{"authBinding":{"accountId":"a"},"usage_script":{"code":"c","apiKey":"sk-1"},"localProxyRequestOverrides":{"headers":{"X-Key":"sk-2"}}}"#;
        let sealed = map_meta_secrets(meta, &|t| seal_with(Some(&cipher), t)).unwrap();
        assert!(!sealed.contains("sk-1") && !sealed.contains("sk-2"));
        let value: Value = serde_json::from_str(&sealed).unwrap();
        assert_eq!(value["authBinding"]["accountId"], "a");
        assert_eq!(value["usage_script"]["code"], "c");
        assert_eq!(
            map_meta_secrets(&sealed, &|t| open_with(Some(&cipher), t)).unwrap(),
            meta
        );
        assert!(map_meta_secrets("{}", &|t| seal_with(Some(&cipher), t)).is_none());
    }

    #[test]
    fn database_round_trip_covers_every_credential_column() {
        let db = crate::database::Database::memory().unwrap();
        let conn = db.conn.lock().unwrap();
        conn.execute_batch(
            r#"INSERT INTO providers (id, app_type, name, settings_config, meta)
                 VALUES ('p', 'claude', 'P', '{"k":"sk-provider"}', '{"usage_script":{"apiKey":"sk-usage"}}');
               INSERT INTO mcp_servers (id, name, server_config) VALUES ('m', 'M', '{"env":{"T":"sk-mcp"}}');
               INSERT INTO proxy_live_backup (app_type, original_config, backed_up_at) VALUES ('claude', '{"k":"sk-live"}', 'now');
               INSERT OR REPLACE INTO settings (key, value) VALUES ('global_proxy_url', 'http://u:sk-proxy@h:1'), ('plain', 'sk-visible');"#,
        )
        .unwrap();
        let dump = || -> String {
            let mut all = String::new();
            for sql in [
                "SELECT settings_config || meta FROM providers",
                "SELECT server_config FROM mcp_servers",
                "SELECT original_config FROM proxy_live_backup",
                "SELECT value FROM settings WHERE key = 'global_proxy_url'",
            ] {
                all += &conn
                    .query_row(sql, [], |row| row.get::<_, String>(0))
                    .unwrap();
            }
            all
        };
        let before = dump();
        let cipher = cipher_from(9);
        let seal = |t: String| seal_with(Some(&cipher), t);
        let open = |t: String| open_with(Some(&cipher), t);
        let seal_meta = |t: String| map_meta_secrets(&t, &seal).unwrap_or(t);
        let open_meta = |t: String| map_meta_secrets(&t, &open).unwrap_or(t);

        assert_eq!(rewrite_database(&conn, &seal, &seal_meta).unwrap(), 5);
        assert!(!dump().contains("sk-"));
        assert!(has_unreadable(&conn).unwrap());
        assert_eq!(rewrite_database(&conn, &seal, &seal_meta).unwrap(), 0);
        rewrite_database(&conn, &open, &open_meta).unwrap();
        assert_eq!(dump(), before);
        assert!(!has_unreadable(&conn).unwrap());
    }

    #[test]
    fn an_unreadable_file_is_kept_before_it_is_replaced() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("store.json");
        let sealed = seal_with(Some(&cipher_from(5)), "{}".into());
        std::fs::write(&path, &sealed).unwrap();
        write_private(&path, b"{\"new\":1}").unwrap();
        let kept: Vec<_> = std::fs::read_dir(dir.path())
            .unwrap()
            .filter_map(Result::ok)
            .filter(|e| e.file_name().to_string_lossy().contains(".unreadable-"))
            .collect();
        assert_eq!(kept.len(), 1);
        assert_eq!(std::fs::read_to_string(kept[0].path()).unwrap(), sealed);
        assert_eq!(std::fs::read_to_string(&path).unwrap(), "{\"new\":1}");
    }
}
