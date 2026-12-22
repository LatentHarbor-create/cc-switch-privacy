<#
Starts the app on a clean, throwaway Windows machine and checks two promises:
- it makes no network connection on its own;
- it stores its encryption key in Windows Credential Manager.

Uses the Windows Filtering Platform audit log, which records every allowed
connection with the program that opened it. Needs administrator rights and
changes the audit policy, so it refuses to run outside CI.
#>
param([Parameter(Mandatory)][string]$Exe, [int]$Seconds = 60)
$ErrorActionPreference = "Stop"
if (-not $env:GITHUB_ACTIONS) { throw "Run this only on a CI machine: it changes the audit policy." }

$exePath = (Resolve-Path $Exe).Path
$name = [IO.Path]::GetFileName($exePath)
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
$running = -not $app.HasExited
$connections = @(Get-OutboundConnections $start)
$credential = [bool]((cmdkey /list) -match "cc-switch-privacy:data-key-v1")
if ($running) { taskkill /PID $app.Id /T /F | Out-Null }

$own = @($connections | Where-Object Program -eq $name)
$webview = @($connections | Where-Object Program -eq "msedgewebview2.exe")
"Still running after $Seconds s: $running"
"Encryption key in Credential Manager: $credential"
"Connections by the app: $($own.Count)"
$own | Group-Object Address, Port | Format-Table Count, Name -AutoSize | Out-String
"Connections by the WebView2 runtime (Microsoft component): $($webview.Count)"
$webview | Group-Object Address, Port | Format-Table Count, Name -AutoSize | Out-String

$failures = @()
if (-not $running) { $failures += "the app exited early" }
if (-not $credential) { $failures += "no encryption key in Credential Manager" }
if ($own.Count) { $failures += "the app opened network connections on its own" }
if ($failures) { throw ($failures -join "; ") }
exit 0
