; Offers a disk other than C first, and never deletes the user's work (the "data" folder) on update or removal.
!macro customInit
  ${ifNot} ${isUpdated}
    ReadRegStr $R8 HKCU "${INSTALL_REGISTRY_KEY}" InstallLocation
    StrCpy $R7 $INSTDIR 1
    ${if} $R8 == ""
    ${andIf} $R7 == "C" ; a folder given on the command line stays
      System::Call 'kernel32::GetDriveType(t "D:\") i .r0'
      ${if} $0 == 3
        StrCpy $INSTDIR "D:\Frontline Editor"
      ${else}
        System::Call 'kernel32::GetDriveType(t "E:\") i .r0'
        ${if} $0 == 3
          StrCpy $INSTDIR "E:\Frontline Editor"
        ${else}
          System::Call 'kernel32::GetDriveType(t "F:\") i .r0'
          ${if} $0 == 3
            StrCpy $INSTDIR "F:\Frontline Editor"
          ${endif}
        ${endif}
      ${endif}
    ${endif}
  ${endif}
!macroend
!macro customRemoveFiles
  SetOutPath $TEMP
  FindFirst $R0 $R1 "$INSTDIR\*.*"
  fe_loop:
    StrCmp $R1 "" fe_done
    StrCmp $R1 "." fe_next
    StrCmp $R1 ".." fe_next
    StrCmp $R1 "data" fe_next
    IfFileExists "$INSTDIR\$R1\*.*" 0 fe_file
      RMDir /r "$INSTDIR\$R1"
      Goto fe_next
    fe_file:
      Delete "$INSTDIR\$R1"
    fe_next:
    FindNext $R0 $R1
    Goto fe_loop
  fe_done:
  FindClose $R0
  RMDir "$INSTDIR"
!macroend
!macro customInstall
  FileOpen $R9 "$INSTDIR\lang.txt" w
  ${if} $LANGUAGE == 1055
    FileWrite $R9 "tr"
  ${else}
    FileWrite $R9 "en"
  ${endif}
  FileClose $R9
  ; the setup keeps a copy of itself on C for a kind of update this program does not use
  Delete "$LOCALAPPDATA\${APP_INSTALLER_STORE_FILE}"
  RMDir "$LOCALAPPDATA\frontline-editor-updater"
!macroend
