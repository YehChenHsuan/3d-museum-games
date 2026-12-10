@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Please install Node.js 22 or later. & pause & exit /b 1)
if not exist dist\world.js (
  call npm.cmd ci || (pause & exit /b 1)
  call npm.cmd run build || (pause & exit /b 1)
)
node tools\serve.mjs --open
if errorlevel 1 pause

