@echo off
rem Deploy Next.js portfolio len Vercel
chcp 65001 >nul
title Deploy Vercel - Next.js

echo =======================================================
echo DEPLOY PROJECT LEN VERCEL
echo =======================================================
echo.

rem Kiem tra Node.js - su dung powershell short
powershell -NoProfile -Command "node -v" >nul 2>&1
if %errorlevel% neq 0 (
    echo [L] Chua co Node.js. Tai tai lieu tai https://nodejs.org.
    pause
    exit /b 1
)
echo [OK] Node.js da tai truong.

where vercel >nul 2>nul
if errorlevel 1 (
    echo [C] Chua co Vercel CLI. Dang cai dat...
    npm install -g vercel@latest >nul 2>&1
    if errorlevel 1 (
        echo [X] Cai dat Vercel that bai.
        pause
        exit /b 1
    )
    echo [OK] Da cai dat Vercel CLI.
) else (
    echo [OK] Da co Vercel CLI.
)

echo.
echo [1] Login Vercel (chay 1 lan dau tien)
echo [2] Chi deploy (nau da login tre)
set /p CHON="Lua chon (1 hoac 2, mac dinh 1): "

if "%CHON%"=="2" goto DEPLOY_ONLY
if "%CHON%"=="1" goto LOGIN
echo Lua chon khong hop le. Chay lai script.
pause
exit /b 1

:LOGIN
echo.
echo Dang dau vao Vercel...
vercel login
if errorlevel 1 (
    echo [X] Login that bai.
    pause
    exit /b 1
)
goto DEPLOY

:DEPLOY_ONLY
echo.
echo Da si se Login Vercel (token da luu tru).
echo.

:DEPLOY
echo Dang deploy project len Vercel...
cd /d "%~dp0\.."
vercel --prod

if errorlevel 1 (
    echo [X] Deploy that bai. Kiem tra log tren.
    pause
    exit /b 1
)

echo.
echo =======================================================
echo DEPLOY THANH CONG!
echo.
echo - Truy cap tai: https://portfolio-e8yigjav9-dinh-nt1.vercel.app
echo - Quan ly tai: https://vercel.com/dashboard
echo =======================================================

pause