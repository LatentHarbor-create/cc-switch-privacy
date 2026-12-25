; Additions to Tauri's NSIS template (bundle.windows.nsis.installerHooks in tauri.conf.json).
;
; Version 0.1.2 was installed with an MSI. The template only finds an MSI listed under HKLM and
; removes it with a question on screen, but ours is per-user and normally listed under HKCU. Left
; alone, both would stay installed in the same folder, and removing the old one later would delete
; the new program. So the old one is removed here without questions, and what its removal takes
; along is put back: the startup entry and the shortcuts.
;
; The template includes this file before it defines PRODUCTNAME, its variables and its plugins.
; The macros at the end are expanded later and can use them; the functions cannot.

; productName and publisher in tauri.conf.json, and APP_NAME in auto_launch.rs.
!define OUR_NAME "CC Switch Privacy"
; mainBinaryName in tauri.conf.json. It must differ from the official app's cc-switch.exe, or
; an update of this app would close that one too.
!define OUR_EXE "cc-switch-privacy.exe"
!define UNINSTALL_LIST "Software\Microsoft\Windows\CurrentVersion\Uninstall"
!define STARTUP_LIST "Software\Microsoft\Windows\CurrentVersion\Run"

Var Prepared
Var OldMsi
Var OldMsiRemoved
Var OldFolder
Var OldStartup
Var OldDesktopLink

; Notes what is there before anything is removed, and picks the folder of a first installation.
Function PrepareInstall
  ${If} $Prepared == "1"
    Return
  ${EndIf}
  StrCpy $Prepared "1"

  ReadRegStr $OldStartup HKCU "${STARTUP_LIST}" "${OUR_NAME}"
  ${If} ${FileExists} "$DESKTOP\${OUR_NAME}.lnk"
    StrCpy $OldDesktopLink "1"
  ${EndIf}

  ; Written by the MSI, with a backslash at the end.
  ReadRegStr $OldFolder HKCU "Software\ccswitchprivacy\${OUR_NAME}" "InstallDir"
  StrCpy $0 $OldFolder 1 -1
  ${If} $0 == "\"
    StrCpy $OldFolder $OldFolder -1
  ${EndIf}

  ; The template's own default. Anything else was chosen by the user or by an earlier installation.
  ${If} $INSTDIR == "$LOCALAPPDATA\${OUR_NAME}"
    ${If} $OldFolder != ""
      StrCpy $INSTDIR $OldFolder
    ${Else}
      StrCpy $INSTDIR "$LOCALAPPDATA\Programs\${OUR_NAME}"
    ${EndIf}
  ${EndIf}
  ClearErrors
FunctionEnd

!macro FindOldMsiIn ROOT
  ${If} $OldMsi == ""
    StrCpy $0 0
    ${Do}
      EnumRegKey $1 ${ROOT} "${UNINSTALL_LIST}" $0
      ${If} $1 == ""
        ${ExitDo}
      ${EndIf}
      IntOp $0 $0 + 1
      ReadRegStr $2 ${ROOT} "${UNINSTALL_LIST}\$1" "DisplayName"
      ReadRegStr $3 ${ROOT} "${UNINSTALL_LIST}\$1" "Publisher"
      ReadRegDWORD $4 ${ROOT} "${UNINSTALL_LIST}\$1" "WindowsInstaller"
      ${If} $2 == "${OUR_NAME}"
      ${AndIf} $3 == "${OUR_NAME}"
      ${AndIf} $4 = 1
        StrCpy $OldMsi $1
        ${ExitDo}
      ${EndIf}
    ${Loop}
  ${EndIf}
!macroend

; Sets $OldMsi to the product code of an installed MSI, or to "".
Function FindOldMsi
  StrCpy $OldMsi ""
  !insertmacro FindOldMsiIn HKCU
  !insertmacro FindOldMsiIn HKLM
  ClearErrors
FunctionEnd

; The app must not be running: Windows Installer would delete its file at the next restart.
Function RemoveOldMsi
  ClearErrors
  ExecWait '"$SYSDIR\msiexec.exe" /x $OldMsi /qn /norestart' $0
  ${If} ${Errors}
    StrCpy $0 -1
  ${EndIf}
  ; 1605: it was listed but no longer installed. 3010: a restart will finish the removal.
  ${If} $0 <> 0
  ${AndIf} $0 <> 1605
  ${AndIf} $0 <> 3010
    MessageBox MB_ICONSTOP "$(unableToUninstall) ($0)" /SD IDOK
    SetErrorLevel 2
    Quit
  ${EndIf}
  StrCpy $OldMsiRemoved "1"
FunctionEnd

; Runs before the first page; not at all with /S.
!define MUI_CUSTOMFUNCTION_GUIINIT PrepareWindow
Function PrepareWindow
  Call PrepareInstall
  ; The updater's mode. Without this, the template's next step would ask before it removes an
  ; MSI listed under HKLM. The updater has already ended the app; do not depend on the timing.
  ClearErrors
  ${GetOptions} $CMDLINE "/P" $0
  ${IfNot} ${Errors}
    Call FindOldMsi
    ${If} $OldMsi != ""
      nsExec::Exec '"$SYSDIR\taskkill.exe" /f /im ${OUR_EXE}'
      Pop $0
      Call RemoveOldMsi
    ${EndIf}
  ${EndIf}
  ClearErrors
FunctionEnd

!macro NSIS_HOOK_PREINSTALL
  Call PrepareInstall
  SetOutPath $INSTDIR
  ; With /S the template has already made its default folder. Only an empty one is removed.
  ${If} $INSTDIR != "$LOCALAPPDATA\${OUR_NAME}"
    RMDir "$LOCALAPPDATA\${OUR_NAME}"
  ${EndIf}

  Call FindOldMsi
  ${If} $OldMsi != ""
    !insertmacro CheckIfAppIsRunning "$OldFolder\${OUR_EXE}" "${PRODUCTNAME}"
    Call RemoveOldMsi
    ; The removal can take the folder along.
    SetOutPath $INSTDIR
  ${EndIf}
  ${If} $OldMsiRemoved == "1"
    ; Makes the template create the shortcuts, which it does not do for an update.
    StrCpy $WixMode 1
  ${EndIf}

  ; The folder can have held the portable version. With its marker the app would not update itself.
  Delete "$INSTDIR\portable.ini"
!macroend

!macro NSIS_HOOK_POSTINSTALL
  ReadRegStr $0 HKCU "${STARTUP_LIST}" "${OUR_NAME}"
  ${If} $OldStartup != ""
  ${AndIf} $0 == ""
    WriteRegStr HKCU "${STARTUP_LIST}" "${OUR_NAME}" "$\"$INSTDIR\${OUR_EXE}$\""
  ${EndIf}

  ; ($PassiveMode or silent) and the rest: no new desktop shortcut for someone who had none.
  ${If} $PassiveMode = 1
  ${OrIf} ${Silent}
  ${AndIf} $OldMsiRemoved == "1"
  ${AndIf} $OldDesktopLink != "1"
    Delete "$DESKTOP\${OUR_NAME}.lnk"
  ${EndIf}

  ; The uninstaller asks for a language when none is stored, and only a visible installation stores it.
  WriteRegStr HKCU "${MANUPRODUCTKEY}" "Installer Language" $LANGUAGE
  ClearErrors
!macroend

!macro NSIS_HOOK_POSTUNINSTALL
  ; The template keeps the folder and the language unless the box for the cache is ticked.
  ${If} $UpdateMode <> 1
    DeleteRegKey HKCU "${MANUPRODUCTKEY}"
    DeleteRegKey /ifempty HKCU "${MANUKEY}"
  ${EndIf}
!macroend
