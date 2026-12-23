<#
Starts the app on a clean, throwaway Windows machine and checks three promises:
- the app makes no network connection on its own;
- the WebView2 runtime that draws its window makes none either;
- the encryption key is stored in Windows Credential Manager.

Uses the Windows Filtering Platform audit log, which records every allowed
connection with the program that opened it. Needs administrator rights and
changes the audit policy, so it refuses to run outside CI.
#>
param(
  [Parameter(Mandatory)][string]$Exe,
  [int]$Seconds = 60,
  [string]$OutDir = "startup-check"
)
$ErrorActionPreference = "Stop"
if (-not $env:GITHUB_ACTIONS) { throw "Run this only on a CI machine: it changes the audit policy." }

$exePath = (Resolve-Path $Exe).Path
$name = [IO.Path]::GetFileName($exePath)
$out = (New-Item -ItemType Directory -Force $OutDir).FullName
# "Filtering Platform Connection", by GUID so that the system language does not matter.
auditpol /set /subcategory:"{0CCE9226-69AE-11D9-BED3-505054503030}" /success:enable | Out-Null
if ($LASTEXITCODE -ne 0) { throw "auditpol failed" }

function Get-OutboundConnections([datetime]$Since) {
  Get-WinEvent -FilterHashtable @{ LogName = "Security"; Id = 5156; StartTime = $Since } -ErrorAction SilentlyContinue |
    ForEach-Object {
      $data = @{}
      foreach ($item in ([xml]$_.ToXml()).Event.EventData.Data) { $data[$item.Name] = $item.'#text' }
      [pscustomobject]@{
        Program = [IO.Path]::GetFileName($data.Application)
        Address = $data.DestAddress
        Port    = $data.DestPort
        Out     = $data.Direction -eq "%%14593"
      }
    } | Where-Object { $_.Out -and $_.Address -notmatch '^(127\.|::1$|0\.0\.0\.0$|::$)' }
}

function Show-Connections([string]$Title, $Connections) {
  "${Title}: $(@($Connections).Count)"
  $Connections | Group-Object Address, Port | Format-Table Count, Name -AutoSize | Out-String
}

function Save-Screenshot([string]$Path) {
  Add-Type -AssemblyName System.Windows.Forms, System.Drawing
  $bounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
  $bitmap = New-Object System.Drawing.Bitmap $bounds.Width, $bounds.Height
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.CopyFromScreen($bounds.Location, [System.Drawing.Point]::Empty, $bounds.Size)
  $bitmap.Save($Path, [System.Drawing.Imaging.ImageFormat]::Png)
  $graphics.Dispose(); $bitmap.Dispose()
}

# Prove that the log sees connections before trusting an empty result.
$start = Get-Date
curl.exe --silent --output NUL https://github.com
Start-Sleep -Seconds 3
if (-not (Get-OutboundConnections $start | Where-Object Program -eq "curl.exe")) {
  throw "The audit log did not record a known connection, so this check cannot be trusted."
}

$start = Get-Date
$app = Start-Process -FilePath $exePath -PassThru
Start-Sleep -Seconds $Seconds
$app.Refresh()
$running = -not $app.HasExited
$title = if ($running) { $app.MainWindowTitle } else { "" }
$connections = @(Get-OutboundConnections $start)
$credential = [bool]((cmdkey /list) -match "cc-switch-privacy:data-key-v1")
try { Save-Screenshot (Join-Path $out "window.png") } catch { Write-Warning "No screenshot: $_" }
if ($running) { taskkill /PID $app.Id /T /F | Out-Null }

$own = @($connections | Where-Object Program -eq $name)
$webview = @($connections | Where-Object Program -eq "msedgewebview2.exe")
"Still running after $Seconds s: $running"
"Window title: '$title'"
"Encryption key in Credential Manager: $credential"
Show-Connections "Connections by the app" $own
Show-Connections "Connections by the WebView2 runtime" $webview
"Warnings and errors in the app log:"
Get-ChildItem "$env:USERPROFILE\.cc-switch-privacy\logs" -Filter *.log -ErrorAction SilentlyContinue |
  Get-Content -Encoding utf8 | Select-String "WARN|ERROR" | Select-Object -First 40 | Out-String

# Name the hosts, so that a leftover connection can be traced without another run.
if ($webview.Count) {
  $config = Get-Content src-tauri/tauri.windows.conf.json -Raw | ConvertFrom-Json
  $netLog = Join-Path $out "webview-netlog.json"
  $env:WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS = "$($config.app.windows[0].additionalBrowserArgs) --log-net-log=`"$netLog`""
  $app = Start-Process -FilePath $exePath -PassThru
  Start-Sleep -Seconds 30
  if (-not $app.HasExited) { taskkill /PID $app.Id /T /F | Out-Null }
  Start-Sleep -Seconds 2
  "Hosts named in the WebView2 network log:"
  if (Test-Path $netLog) {
    [regex]::Matches((Get-Content $netLog -Raw), '(?:https?|wss?)://[A-Za-z0-9.-]+') |
      Group-Object Value | Sort-Object Count -Descending | Format-Table Count, Name -AutoSize | Out-String
  } else { "(no log was written)" }
}

$failures = @()
if (-not $running) { $failures += "the app exited early" }
if ($running -and -not $title) { $failures += "no window appeared" }
if (-not $credential) { $failures += "no encryption key in Credential Manager" }
if ($own.Count) { $failures += "the app opened network connections on its own" }
if ($webview.Count) { $failures += "the WebView2 runtime opened network connections" }
if ($failures) { throw ($failures -join "; ") }
exit 0
