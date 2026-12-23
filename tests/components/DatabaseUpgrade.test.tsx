import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DatabaseUpgrade } from "@/components/DatabaseUpgrade";

const state = vi.hoisted(() => ({
  installable: true,
  invoke: vi.fn(),
  checkForUpdate: vi.fn(),
  openPortableUpdateDownload: vi.fn(async () => {}),
  openExternal: vi.fn(async () => {}),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock("@tauri-apps/api/core", () => ({ invoke: state.invoke }));
vi.mock("@tauri-apps/api/event", () => ({ listen: async () => () => {} }));
vi.mock("@tauri-apps/plugin-process", () => ({ exit: vi.fn() }));
vi.mock("@/lib/updater", () => ({ checkForUpdate: state.checkForUpdate }));
vi.mock("@/lib/api/settings", () => ({
  settingsApi: {
    openPortableUpdateDownload: state.openPortableUpdateDownload,
    openExternal: state.openExternal,
  },
}));

const click = async (name: string) =>
  userEvent.click(await screen.findByRole("button", { name }));

describe("DatabaseUpgrade", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.installable = true;
    state.invoke.mockImplementation(async (command: string) =>
      command === "can_install_updates" ? state.installable : true,
    );
    state.checkForUpdate.mockResolvedValue({
      status: "available",
      info: { currentVersion: "0.1.2", availableVersion: "0.2.0" },
    });
    render(
      <DatabaseUpgrade payload={{ db_version: 9, supported_version: 8 }} />,
    );
  });

  it("goes online only when asked to, then installs", async () => {
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(state.checkForUpdate).not.toHaveBeenCalled();
    await click("settings.checkForUpdates");
    await click("dbUpgrade.upgradeNow");
    expect(state.invoke).toHaveBeenCalledWith("install_update_and_restart");
  });

  it("opens the download where updates cannot be installed", async () => {
    state.installable = false;
    await click("settings.checkForUpdates");
    await click("dbUpgrade.upgradeNow");
    await waitFor(() =>
      expect(state.openPortableUpdateDownload).toHaveBeenCalledWith("0.2.0"),
    );
    expect(state.invoke).not.toHaveBeenCalledWith("install_update_and_restart");
  });

  it("offers the release page when the check fails", async () => {
    state.checkForUpdate.mockRejectedValue(new Error("offline"));
    await click("settings.checkForUpdates");
    expect(await screen.findByText("offline")).toBeInTheDocument();
    await click("dbUpgrade.openReleases");
    expect(state.openExternal).toHaveBeenCalledWith(
      "https://github.com/LatentHarbor-create/cc-switch-privacy/releases",
    );
  });
});
