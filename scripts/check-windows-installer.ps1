<#
Installs, updates and removes the MSI on a throwaway Windows machine, and checks that
- it installs for the current user, without the portable marker;
- with -NewerMsi: a silent update closes and restarts this app, but leaves the official CC Switch alone
  (a stand-in process named cc-switch.exe);
- removing it leaves no program files, shortcut or startup entry, and keeps the user's data.
#>
param([Parameter(Mandatory)][string]$Msi, [string]$NewerMsi)
$ErrorActionPreference = "Stop"
if (-not $env:GITHUB_ACTIONS) { throw "Run this only on a CI machine." }

$msiPath = (Resolve-Path $Msi).Path
$dir = "$env:LOCALAPPDATA\Programs\CC Switch Privacy"
$exe = "$dir\cc-switch-privacy.exe"
$link = "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\CC Switch Privacy\CC Switch Privacy.lnk"
$run = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Run"
$data = "$env:USERPROFILE\.cc-switch-privacy"

function Assert([bool]$Condition, [string]$What) {
  if (-not $Condition) { throw "FAILED: $What" }
  "ok: $What"
}
function Invoke-Msi([string]$Arguments) {
  $p = Start-Process msiexec.exe -ArgumentList "$Arguments /l*v `"$env:RUNNER_TEMP\msi.log`"" -Wait -PassThru
  if ($p.ExitCode -ne 0) {
    Get-Content "$env:RUNNER_TEMP\msi.log" -Tail 60
    throw "msiexec $Arguments returned $($p.ExitCode)"
  }
}
# Where "Installed apps" in Windows Settings looks.
function Get-Listed {
  "HKCU:\Software", "HKLM:\Software", "HKLM:\Software\WOW6432Node" |
    ForEach-Object { Get-ChildItem "$_\Microsoft\Windows\CurrentVersion\Uninstall" -ErrorAction SilentlyContinue } |
    Get-ItemProperty -ErrorAction SilentlyContinue |
    Where-Object { $_.PSObject.Properties["DisplayName"] -and $_.DisplayName -eq "CC Switch Privacy" }
}
function Get-App { Get-Process cc-switch-privacy -ErrorAction SilentlyContinue }

# The stand-in: any long-running program under the official app's file name.
$decoyDir = New-Item -ItemType Directory -Force "$env:RUNNER_TEMP\official"
Copy-Item "$env:SystemRoot\System32\PING.EXE" "$decoyDir\cc-switch.exe"
$decoy = Start-Process "$decoyDir\cc-switch.exe" -ArgumentList "-n 900 127.0.0.1" -PassThru -WindowStyle Hidden

# An installed copy must not think it is portable, even in a folder that was.
New-Item -ItemType Directory -Force $dir | Out-Null
Set-Content "$dir\portable.ini" "portable=true"
Invoke-Msi "/i `"$msiPath`" /qn"
Assert (Test-Path $exe) "installed for the current user"
Assert (-not (Test-Path "$dir\portable.ini")) "portable marker removed"
Assert (Test-Path $link) "Start menu shortcut"
$listed = @(Get-Listed)
$listed | Select-Object PSPath, DisplayName, DisplayVersion, Publisher, InstallLocation | Format-List | Out-String
Assert ($listed.Count -eq 1) "listed once under installed apps"
$command = (Get-ItemProperty "HKCU:\Software\Classes\ccswitchprivacy\shell\open\command")."(default)"
"link command: $command"
# Windows Installer writes the short (8.3) path here, so compare the file, not its name.
$target = [regex]::Match($command, '^"([^"]+)" "%1"$').Groups[1].Value
Assert ($target -and (Get-FileHash $target).Hash -eq (Get-FileHash $exe).Hash) "link protocol registered"

$first = Start-Process $exe -PassThru
Start-Sleep -Seconds 15
Assert (-not $first.HasExited) "installed app runs"

# Needs a package with a higher version: installing the same one again is a repair to Windows
# Installer, and the package does not start the app after a repair.
if ($NewerMsi) {
  $msiPath = (Resolve-Path $NewerMsi).Path
  # What tauri-plugin-updater runs.
  Invoke-Msi "/i `"$msiPath`" /passive /promptrestart REBOOT=ReallySuppress AUTOLAUNCHAPP=True"
  Start-Sleep -Seconds 10
  $first.Refresh()
  Assert $first.HasExited "update closed the running app"
  Assert ([bool](Get-App)) "update started the app again"
  Assert (@(Get-Listed).Count -eq 1) "still listed once after the update"
  Assert (-not $decoy.HasExited) "update left the official app running"
}

Get-App | Stop-Process -Force
Start-Sleep -Seconds 2
Set-ItemProperty $run "CC Switch Privacy" "`"$exe`""
Invoke-Msi "/x `"$msiPath`" /qn"
Assert (-not (Test-Path $exe)) "program removed"
Assert (-not (Test-Path $link)) "shortcut removed"
Assert (@(Get-Listed).Count -eq 0) "no longer listed"
Assert (-not (Get-ItemProperty $run)."CC Switch Privacy") "startup entry removed"
Assert (Test-Path "$data\cc-switch.db") "settings kept"
Assert (-not $decoy.HasExited) "removal left the official app running"
$decoy | Stop-Process -Force
exit 0
