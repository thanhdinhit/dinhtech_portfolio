@echo off
rem Nhap dup de cai dat, cau hinh va chay trang. Xem scripts\run.mjs
chcp 65001 >nul
title DinhTech portfolio
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Chua co Node.js. Tai ban LTS tai https://nodejs.org roi chay lai file nay.
  pause
  exit /b 1
)
node scripts\run.mjs %*
set "code=%errorlevel%"
if not "%code%"=="0" pause
exit /b %code%
