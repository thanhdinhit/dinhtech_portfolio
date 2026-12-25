@echo off
rem Dua trang len GitHub Pages. Xem scripts\deploy.mjs
chcp 65001 >nul
title DinhTech deploy
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Chua co Node.js. Tai ban LTS tai https://nodejs.org roi chay lai file nay.
  pause
  exit /b 1
)
node scripts\deploy.mjs %*
set "code=%errorlevel%"
pause
exit /b %code%
