@echo off
setlocal
cd /d "%~dp0"
if not exist "package.json" (
  echo Extract the whole ZIP and start this file from the bms directory.
  goto failed
)
where node.exe >nul 2>&1 || goto nodeMissing
where npm.cmd >nul 2>&1 || goto nodeMissing
node -e "const [a,b]=process.versions.node.split('.').map(Number);if(a<22 || (a===22 && b<12)) process.exit(1)" || goto nodeMissing
if not exist ".env.local" (
  echo Set the Supabase URL and publishable key in bms\.env.local.
  goto failed
)
echo Checking public BRS data. This portal uses your configured database.
node scripts\check-connection.mjs
if errorlevel 1 echo Connection check incomplete. See the message above.
if not exist "node_modules\.bin\vite.cmd" (
  echo Installing dependencies for the first launch...
  call npm.cmd ci --no-audit --no-fund
  if errorlevel 1 goto failed
)
echo Opening the BMS portal on this computer. Leave this window open.
call npm.cmd run dev -- --host 127.0.0.1 --open
if errorlevel 1 goto failed
exit /b 0
:nodeMissing
echo Install Node.js 22.12 or newer with npm before running this portal.
:failed
pause
exit /b 1
