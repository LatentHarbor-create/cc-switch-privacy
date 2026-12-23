/**
 * Privacy fork: opening the Apps page only looks at this computer. Release
 * servers (npm, GitHub, PyPI and others) are asked for newer versions after the
 * user clicks "Check for updates", or at startup when that setting is on.
 */

/** Same length as the page's version cache, so one click covers one refresh. */
const WINDOW_MS = 10 * 60 * 1000;

let allowedAt: number | null = null;

export function allowOnlineToolChecks(): void {
  allowedAt = Date.now();
}

export function onlineToolChecksAllowed(): boolean {
  return allowedAt !== null && Date.now() - allowedAt < WINDOW_MS;
}

/** When the user last asked for an online check in this session. */
export function lastOnlineToolCheck(): number | null {
  return allowedAt;
}

interface LatestInfo {
  name: string;
  version: string | null;
  latest_version: string | null;
  update_blocked_by_node: unknown;
}

const known = new Map<string, LatestInfo>();

export function rememberLatestVersions(tools: readonly LatestInfo[]): void {
  for (const tool of tools) if (tool.latest_version) known.set(tool.name, tool);
}

/** Fill a local-only result with what the last online check found. */
export function withKnownLatestVersions<T extends LatestInfo>(
  tools: readonly T[],
): T[] {
  return tools.map((tool) => {
    const last = known.get(tool.name);
    if (!last || !tool.version || tool.latest_version) return tool;
    return {
      ...tool,
      latest_version: last.latest_version,
      update_blocked_by_node:
        tool.version === last.version ? last.update_blocked_by_node : null,
    };
  });
}
