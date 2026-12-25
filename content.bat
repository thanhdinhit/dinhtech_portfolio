@echo off
rem Nhap dup de them, sua du an, san pham, bai viet. Xem scripts\content.mjs
chcp 65001 >nul
title DinhTech - noi dung trang
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Chua co Node.js. Tai ban LTS tai https://nodejs.org roi chay lai file nay.
  pause
  exit /b 1
)
node scripts\content.mjs %*
set "code=%errorlevel%"
if not "%code%"=="0" pause
exit /b %code%
