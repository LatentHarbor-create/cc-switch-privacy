#!/usr/bin/env node
/**
 * Runs a real in-app update on a throwaway Windows machine: the installed test
 * version finds a newer one on a local server, refuses it while the signature
 * is wrong, then installs it and starts again. See .github/workflows/update-test.yml.
 *
 *   node scripts/check-windows-update.mjs <new installer.exe> <new version>
 *
 * Expects the signature in <new installer.exe>.sig and the old version already installed. The app is
 * driven through the debugging port of its WebView2 window, which only the test
 * builds open.
 */
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

if (!process.env.GITHUB_ACTIONS)
  throw new Error("Run this only on a CI machine.");
const [installer, newVersion] = process.argv.slice(2);
const exe = path.join(
  process.env.LOCALAPPDATA,
  "Programs/CC Switch Privacy/cc-switch-privacy.exe",
);
const SERVER = 8123; // also in update-test.yml
const DEBUG = 9333; // also in update-test.yml
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(what, seconds, probe) {
  const end = Date.now() + seconds * 1000;
  for (;;) {
    const value = await Promise.resolve()
      .then(probe)
      .catch(() => null);
    if (value) {
      console.log(`ok: ${what}`);
      return value;
    }
    if (Date.now() > end) throw new Error(`FAILED: ${what}`);
    await sleep(500);
  }
}
const ps = (command) =>
  execFileSync("powershell", ["-NoProfile", "-Command", command], {
    encoding: "utf8",
  }).trim();
const installedVersion = () =>
  // An administrator's per-user MSI can be listed under HKLM. Two entries never equal one version.
  ps(
    "(Get-ItemProperty HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*, HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\* -ErrorAction SilentlyContinue | Where-Object DisplayName -eq 'CC Switch Privacy').DisplayVersion",
  );
const pids = () =>
  ps(
    "(Get-Process cc-switch-privacy -ErrorAction SilentlyContinue).Id -join ','",
  );

const good = fs.readFileSync(`${installer}.sig`, "utf8").trim();
const file = fs.readFileSync(installer);
let served = Buffer.concat([file, Buffer.from("tampered")]);
const server = http
  .createServer((request, response) => {
    console.log(`  ${request.method} ${request.url}`);
    if (request.url === "/new.exe") return response.end(served);
    response.setHeader("content-type", "application/json");
    response.end(
      JSON.stringify({
        version: newVersion,
        notes: "Test",
        pub_date: new Date().toISOString(),
        platforms: {
          "windows-x86_64": {
            signature: good,
            url: `http://127.0.0.1:${SERVER}/new.exe`,
          },
        },
      }),
    );
  })
  .listen(SERVER, "127.0.0.1");

spawn(exe, { detached: true, stdio: "ignore" }).unref();

let targets = "no answer";
const page = await until("the old version shows its window", 60, async () => {
  const list = await (await fetch(`http://127.0.0.1:${DEBUG}/json`)).json();
  targets = list.map(({ type, url }) => `${type} ${url}`).join(", ");
  return list.find(
    (target) => target.type === "page" && !/tray/.test(target.url),
  );
}).catch((error) => {
  console.log(`Debugging port: ${targets}`);
  console.log(
    ps(
      "Get-CimInstance Win32_Process -Filter \"Name='msedgewebview2.exe' or Name='cc-switch-privacy.exe'\" | ForEach-Object CommandLine",
    ),
  );
  throw error;
});
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.onopen = resolve;
  socket.onerror = reject;
});
let id = 0;
/** Runs a backend command like the interface does; `{ ok }` or `{ error }`. */
const invoke = (command) =>
  new Promise((resolve, reject) => {
    const call = ++id;
    socket.addEventListener("message", ({ data }) => {
      const message = JSON.parse(data);
      if (message.id === call)
        resolve(message.result?.result?.value ?? message);
    });
    socket.addEventListener("close", () => reject(new Error("window closed")));
    socket.send(
      JSON.stringify({
        id: call,
        method: "Runtime.evaluate",
        params: {
          expression: `window.__TAURI_INTERNALS__.invoke(${JSON.stringify(command)}).then((ok) => ({ ok }), (error) => ({ error: String(error) }))`,
          awaitPromise: true,
          returnByValue: true,
        },
      }),
    );
  });
await sleep(3000);

const expect = (what, actual, passed) => {
  if (!passed) throw new Error(`FAILED: ${what}: ${JSON.stringify(actual)}`);
  console.log(`ok: ${what}: ${JSON.stringify(actual)}`);
};
const old = installedVersion();
const oldPids = pids();
expect("an old version is installed", old, old && old !== newVersion);
const supported = await invoke("can_install_updates");
expect(
  "the installed copy can update itself",
  supported,
  supported.ok === true,
);
const check = await invoke("check_app_release");
expect("the new version is found", check, check.ok?.version === newVersion);
const refused = await invoke("install_update_and_restart");
expect(
  "a changed installer is refused",
  refused,
  /signature|签名/i.test(refused.error ?? ""),
);
expect(
  "and nothing was installed",
  installedVersion(),
  installedVersion() === old,
);

served = file;
invoke("install_update_and_restart").then(
  (result) => console.log(`  install returned ${JSON.stringify(result)}`),
  () => {},
);
await until(
  `version ${newVersion} is installed`,
  90,
  () => installedVersion() === newVersion,
);
await until("the app started again", 30, () => {
  const now = pids();
  return now && now !== oldPids;
});
server.close();
process.exit(0);
