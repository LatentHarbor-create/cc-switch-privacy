import { useQuery } from "@tanstack/react-query";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { settingsApi } from "@/lib/api/settings";
import { SettingsRow } from "./SettingsLayout";

/** Says whether saved credentials are encrypted with a system keychain key. */
export function SecretStorageRow() {
  const { t } = useTranslation();
  const { data } = useQuery({
    queryKey: ["secretStorageStatus"],
    queryFn: () => settingsApi.getSecretStorageStatus(),
    staleTime: Infinity,
    retry: false,
  });
  if (!data) return null;
  const Icon = data.encrypted ? ShieldCheck : ShieldAlert;
  return (
    <SettingsRow
      label={t("settings.secretStorage.title")}
      description={t(
        data.encrypted
          ? "settings.secretStorage.encryptedHint"
          : "settings.secretStorage.plaintextHint",
      )}
      control={
        <span
          className={`flex items-center gap-1.5 text-body ${
            data.encrypted ? "text-success-text" : "text-warning"
          }`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
          {t(
            data.encrypted
              ? "settings.secretStorage.encrypted"
              : "settings.secretStorage.plaintext",
          )}
        </span>
      }
    />
  );
}
