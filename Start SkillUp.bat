@echo off
setlocal
cd /d "%~dp0"

set "NODE_EXE=C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe"
if not exist "%NODE_EXE%" set "NODE_EXE="
if not defined NODE_EXE for /f "delims=" %%N in ('where.exe node 2^>nul') do if not defined NODE_EXE set "NODE_EXE=%%N"
if not exist "%NODE_EXE%" (
  echo Node.js LTS is required to run SkillUp locally.
  echo Install it from https://nodejs.org/ and open this file again.
  pause
  exit /b 1
)

echo Starting SkillUp on this computer and the same Wi-Fi network...
echo Keep this window open while using the local demo.
echo Open the Local address printed by Vite. For a phone on the same Wi-Fi, use its Network address.
"%NODE_EXE%" "%~dp0node_modules\vite\bin\vite.js" --host 0.0.0.0 --port 5174

endlocal
