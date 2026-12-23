/**
 * This build cannot install updates itself: that needs a signing key. Upstream's
 * update endpoint and key were removed on purpose, because they would replace
 * this app with the official CC Switch. "Check for updates" asks GitHub for the
 * newest release of this project and opens its download page. Keep in step with
 * `UPDATES_CONFIGURED` in src-tauri/src/app_update.rs.
 */
export const APP_UPDATES_CONFIGURED: boolean = false;

export const PROJECT_URL =
  "https://github.com/LatentHarbor-create/cc-switch-privacy";
export const RELEASES_URL = `${PROJECT_URL}/releases`;

/** The project this app is derived from (credited in About). */
export const UPSTREAM_URL = "https://github.com/farion1231/cc-switch";
export const UPSTREAM_NAME = "CC Switch";
