@echo off
setlocal
if not exist "%~dp0install-handler.ps1" (
  echo Extrage toate fisierele din pachet. Lipseste install-handler.ps1.
  pause
  exit /b 1
)
powershell.exe -NoProfile -File "%~dp0install-handler.ps1"
set "result=%ERRORLEVEL%"
pause
exit /b %result%
