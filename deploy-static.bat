@echo off
rem Deploy web tinh (HTML/CSS/JS) len GitHub Pages cho repo thanhdinhit/dinhtech_portfolio
chcp 65001 >nul
title Deploy Web Tinh

where git >nul 2>nul
if errorlevel 1 (
    echo Chua co Git. Tai tai lieu tai https://git-scm.com/download/win.
    pause
    exit /b 1
)

echo Nhap username GitHub cua ban (VD: thanhdinhit):
set /p GITHUB_USER="Username: "

if "%GITHUB_USER%"=="" (
    echo Username khong duoc de trong.
    pause
    exit /b 1
)

set REPO_NAME=dinhtech_portfolio
set SITE_URL=https://%GITHUB_USER%.github.io/%REPO_NAME%/
set REPO_URL=https://github.com/%GITHUB_USER%/%REPO_NAME%.git

echo.
echo Tao repository %REPO_NAME% da duoc tao san?
echo Neu chua, tai https://github.com/new tao moi ten: %REPO_NAME%
echo Phai ton tai de script tiep tuc.
echo.

git init
git add .
git commit -m "init: Web tinh cho GitHub Pages" 2>nul
git branch -M main
git remote add origin %REPO_URL%
git push -u origin main

echo.
echo =======================================================
echo DA PUSH THANH CONG!
echo Repo: %REPO_URL%
echo Tai trang: %SITE_URL%
echo =======================================================
echo.
echo Cach cau hinh Settings -> Pages tren GitHub:
echo - Settings > Pages
echo - Chon "Deploy from a branch"
echo - Chon nhung: "main" branch, "root" folder
echo - Save
echo.
echo Can doi 2-3 phut de GitHub build xong.
echo Sau do mo: %SITE_URL%
echo =======================================================

pause