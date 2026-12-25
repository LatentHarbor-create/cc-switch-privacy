<#
Installs, updates and removes the app on a throwaway Windows machine, and checks that
- it installs for the current user, without the portable marker;
- with -Newer: the updater's silent mode closes and restarts this app, but leaves the official CC Switch
  alone (a stand-in process named cc-switch.exe);
- removing it leaves no program files, shortcut or startup entry, and keeps the user's data;
- with -OldMsi (version 0.1.2 or a build of it): the installer replaces the MSI version, keeps its folder
  and startup entry, and leaves one entry under installed apps.
#>
param([Parameter(Mandatory)][string]$Setup, [string]$Newer, [string]$OldMsi)
$ErrorActionPreference = "Stop"
if (-not $env:GITHUB_ACTIONS) { throw "Run this only on a CI machine." }

$name = "CC Switch Privacy"
$dir = "$env:LOCALAPPDATA\Programs\$name"
$exe = "$dir\cc-switch-privacy.exe"
$menu = "$env:APPDATA\Microsoft\Windows\Start Menu\Programs"
$desktop = "$([Environment]::GetFolderPath('Desktop'))\$name.lnk"
$run = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Run"
$data = "$env:USERPROFILE\.cc-switch-privacy"
# What tauri-plugin-updater runs; version 0.1.2 adds the option for its MSI at the end.
$updateArguments = "/P /R /UPDATE /ARGS"
$updateFrom012 = "$updateArguments REBOOT=ReallySuppress"

function Assert([bool]$Condition, [string]$What) {
  if (-not $Condition) { throw "FAILED: $What" }
  "ok: $What"
}
# Not Start-Process -Wait: that also waits for the app the installer starts.
function Invoke-Program([string]$File, [string]$Arguments) {
  $p = Start-Process $File -ArgumentList $Arguments -PassThru
  $null = $p.Handle # keeps the exit code readable
  if (-not $p.WaitForExit(180000)) { throw "$File $Arguments did not finish" }
  if ($p.ExitCode -ne 0) { throw "$File $Arguments returned $($p.ExitCode)" }
}
function Wait-Until([scriptblock]$Probe, [int]$Seconds = 40) {
  $end = (Get-Date).AddSeconds($Seconds)
  while (-not (& $Probe)) {
    if ((Get-Date) -gt $end) { return $false }
    Start-Sleep -Milliseconds 500
  }
  $true
}
# Where "Installed apps" in Windows Settings looks.
function Get-Listed {
  "HKCU:\Software", "HKLM:\Software", "HKLM:\Software\WOW6432Node" |
    ForEach-Object { Get-ChildItem "$_\Microsoft\Windows\CurrentVersion\Uninstall" -ErrorAction SilentlyContinue } |
    Get-ItemProperty -ErrorAction SilentlyContinue |
    Where-Object { $_.PSObject.Properties["DisplayName"] -and $_.DisplayName -eq $name }
}
function Get-App { Get-Process cc-switch-privacy -ErrorAction SilentlyContinue }
function Get-Links { @(Get-ChildItem $menu -Recurse -Filter "$name.lnk") }
function Get-Startup { (Get-ItemProperty $run).$name }
function Stop-App {
  Get-App | Stop-Process -Force
  Start-Sleep -Seconds 2
}
function Start-App([string]$File) {
  $p = Start-Process $File -PassThru
  Start-Sleep -Seconds 15
  if ($p.HasExited) { throw "FAILED: $File runs" }
  $p
}
function Assert-Restarted($Process) {
  Assert (Wait-Until { $Process.Refresh(); $Process.HasExited }) "update closed the running app"
  Assert (Wait-Until { [bool](Get-App) }) "update started the app again"
}
function Assert-Installed([string]$Folder) {
  $listed = @(Get-Listed)
  $listed | Select-Object PSPath, DisplayVersion, InstallLocation, UninstallString | Format-List | Out-String
  Assert ($listed.Count -eq 1) "listed once under installed apps"
  Assert ($listed[0].UninstallString -eq "`"$Folder\uninstall.exe`"") "and it is this installer's entry"
  Assert (Test-Path "$Folder\cc-switch-privacy.exe") "program is in $Folder"
  Assert (-not (Test-Path "$env:LOCALAPPDATA\$name")) "nothing in the template's default folder"
  Assert ((Get-Links).Count -eq 1) "one Start menu shortcut"
  $command = (Get-ItemProperty "HKCU:\Software\Classes\ccswitchprivacy\shell\open\command")."(default)"
  Assert ($command -eq "`"$Folder\cc-switch-privacy.exe`" `"%1`"") "link protocol registered"
}
function Remove-App([string]$Folder) {
  # The uninstaller continues in a copy of itself, so its own exit says little.
  Invoke-Program "$Folder\uninstall.exe" "/S"
  Assert (Wait-Until { -not (Test-Path $Folder) }) "program folder removed"
  Assert (Wait-Until { @(Get-Listed).Count -eq 0 }) "no longer listed"
  Assert ((Get-Links).Count -eq 0) "Start menu shortcut removed"
  Assert (-not (Test-Path $desktop)) "desktop shortcut removed"
  Assert (-not (Get-Startup)) "startup entry removed"
  Assert (-not (Test-Path "HKCU:\Software\$name")) "installer settings removed"
  Assert (Test-Path "$data\cc-switch.db") "settings kept"
}

$setupPath = (Resolve-Path $Setup).Path

# The stand-in: any long-running program under the official app's file name.
$decoyDir = New-Item -ItemType Directory -Force "$env:RUNNER_TEMP\official"
Copy-Item "$env:SystemRoot\System32\PING.EXE" "$decoyDir\cc-switch.exe"
$decoy = Start-Process "$decoyDir\cc-switch.exe" -ArgumentList "-n 1800 127.0.0.1" -PassThru -WindowStyle Hidden

"== New installation"
# An installed copy must not think it is portable, even in a folder that was.
New-Item -ItemType Directory -Force $dir | Out-Null
Set-Content "$dir\portable.ini" "portable=true"
Invoke-Program $setupPath "/S"
Assert-Installed $dir
Assert (-not (Test-Path "$dir\portable.ini")) "portable marker removed"
Assert ([bool](Get-ItemProperty "HKCU:\Software\$name\$name")."Installer Language") "language stored for the uninstaller"
$first = Start-App $exe

if ($Newer) {
  "== Update"
  Invoke-Program (Resolve-Path $Newer).Path $updateArguments
  Assert-Restarted $first
  Assert-Installed $dir
}

"== Removal"
Stop-App
Set-ItemProperty $run $name "`"$exe`""
Remove-App $dir

if ($OldMsi) {
  $msiPath = (Resolve-Path $OldMsi).Path

  "== From the MSI version, by its updater"
  Invoke-Program msiexec.exe "/i `"$msiPath`" /qn"
  Assert (Test-Path $exe) "MSI version installed"
  Set-ItemProperty $run $name "`"$exe`""
  Remove-Item $desktop -ErrorAction SilentlyContinue
  $old = Start-App $exe
  Invoke-Program $setupPath $updateFrom012
  Assert-Restarted $old
  Assert-Installed $dir
  Assert ((Get-Startup) -eq "`"$exe`"") "startup entry kept"
  Assert (-not (Test-Path $desktop)) "no new desktop shortcut"
  Stop-App
  Remove-App $dir

  "== From the MSI version in a folder of its own, by hand"
  $own = "$env:RUNNER_TEMP\My Tools\Privacy"
  Invoke-Program msiexec.exe "/i `"$msiPath`" /qn INSTALLDIR=`"$own`""
  Assert (Test-Path "$own\cc-switch-privacy.exe") "MSI version installed in its own folder"
  $null = Start-App "$own\cc-switch-privacy.exe"
  Invoke-Program $setupPath "/S"
  Assert-Installed $own
  Assert (Test-Path $desktop) "desktop shortcut kept"
  Assert (-not (Get-Startup)) "no startup entry added"
  Remove-App $own
}

Assert (-not $decoy.HasExited) "the official app was left running"
$decoy | Stop-Process -Force
exit 0
