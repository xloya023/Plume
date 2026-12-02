\xef\xbb\xbf!macro customInstall
  ${ifNot} ${isUpdated}
    MessageBox MB_YESNO|MB_ICONQUESTION "Создать ярлык Plume на рабочем столе?" /SD IDNO IDNO plume_skip_shortcut
    CreateShortCut "$DESKTOP\Plume.lnk" "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
    plume_skip_shortcut:
  ${endIf}
!macroend

!macro customUnInstall
  ${ifNot} ${isUpdated}
    Delete "$DESKTOP\Plume.lnk"
  ${endIf}
!macroend
