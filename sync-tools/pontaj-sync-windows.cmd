@echo off
setlocal
if not exist "%~dp0pontaj-sync-windows.ps1" (
  echo Extrage toate fisierele din pachet. Lipseste pontaj-sync-windows.ps1.
  pause
  exit /b 1
)
powershell.exe -NoProfile -File "%~dp0pontaj-sync-windows.ps1"
set "result=%ERRORLEVEL%"
pause
exit /b %result%
