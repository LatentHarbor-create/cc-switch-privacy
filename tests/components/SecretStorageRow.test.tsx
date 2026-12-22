import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { SecretStorageRow } from "@/components/settings/SecretStorageRow";
import { server } from "../msw/server";
import { createTestQueryClient } from "../utils/testQueryClient";

describe("SecretStorageRow", () => {
  it.each([
    [true, "settings.secretStorage.encrypted"],
    [false, "settings.secretStorage.plaintext"],
  ])("shows whether credentials are encrypted: %s", async (encrypted, key) => {
    server.use(
      http.post("http://tauri.local/get_secret_storage_status", () =>
        HttpResponse.json({ encrypted }),
      ),
    );
    render(
      <QueryClientProvider client={createTestQueryClient()}>
        <SecretStorageRow />
      </QueryClientProvider>,
    );
    expect(await screen.findByText(key)).toBeVisible();
    expect(screen.getByText(`${key}Hint`)).toBeVisible();
  });
});
