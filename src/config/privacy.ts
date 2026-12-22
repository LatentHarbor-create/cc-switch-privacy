/**
 * This build has no release channel yet. Upstream's update endpoint and signing
 * key were removed on purpose: using them would replace this app with the
 * official CC Switch. Keep in step with `UPDATES_CONFIGURED` in
 * src-tauri/src/app_update.rs.
 */
export const APP_UPDATES_CONFIGURED: boolean = false;

/** The project this app is derived from (credited in About). */
export const UPSTREAM_URL = "https://github.com/farion1231/cc-switch";
export const UPSTREAM_NAME = "CC Switch";
