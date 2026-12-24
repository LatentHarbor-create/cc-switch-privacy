import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { GeneralSection } from "@/components/settings/sections/GeneralSection";
import type { SettingsFormState } from "@/hooks/useSettings";
import { LANGUAGES } from "@/i18n/languages";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock("@/components/theme-provider", () => ({
  useTheme: () => ({ theme: "system", setTheme: vi.fn() }),
}));
vi.mock("@/components/settings/TerminalSettings", () => ({
  TerminalSelect: () => null,
}));
vi.mock("@/components/settings/SecretStorageRow", () => ({
  SecretStorageRow: () => null,
}));

it.each(LANGUAGES)("shows the flag of $id from a bundled file", (language) => {
  render(
    <GeneralSection
      settings={{ language: language.id } as SettingsFormState}
      onAutoSave={vi.fn()}
      onOpenApps={vi.fn()}
    />,
  );
  const flag = screen
    .getByRole("combobox", { name: "settings.language" })
    .querySelector("img");
  // A small file becomes a data: address, so only its origin can be checked.
  expect(flag?.getAttribute("src")).toMatch(
    new RegExp(`^data:image/svg|/${language.flag}\\.svg$`),
  );
});
