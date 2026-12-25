@echo off
rem Deploy web tĩnh (HTML/CSS/JS) lên GitHub Pages <username>.github.io
chcp 65001 >nul
title Deploy Web Tĩnh - GitHub Pages

rem Kiểm tra git
where git >nul 2>nul
if errorlevel 1 (
    echo Chua co Git. Tai tai lieu tai https://git-scm.com/download/win de tai Git cho Windows.
    pause
    exit /b 1
)

echo Nhap username GitHub cua ban (VD: dinhtech):
set /p GITHUB_USER="Username: "

if "%GITHUB_USER%"=="" (
    echo Username khong duoc de trong.
    pause
    exit /b 1
)

set REPO_NAME=%GITHUB_USER%.github.io
set REMOTE_URL=https://github.com/%GITHUB_USER%/%REPO_NAME%.git

echo ------------------------------------------------------
echo Tao repository <username>.github.io da duoc tao san?
echo Neu chua, tai https://github.com/new tao moi trang moi ten: %REPO_NAME%
echo Phai ton tai de script tiep tuc.
echo ------------------------------------------------------

echo Khoi tao kho git...
git init

echo Them tat ca file...
git add .

echo Tao commit...
git commit -m "init: Web tinh cho GitHub Pages" 2>nul

echo Dien ten nhanh main...
git branch -M main

echo Gan remote origin...
git remote add origin %REMOTE_URL%

echo Push len main...
git push -u origin main

echo.
echo =======================================================
echo DA PUSH THANH CONG!
echo Repo: %REMOTE_URL%
echo Tai trang: https://%GITHUB_USER%.github.io
echo =======================================================
echo.
echo Lang Settings -> Pages tren GitHub:
echo - Settings > Pages
echo - Chon "Deploy from a branch"
echo - Chon nhung: "main" branch, "root" folder
echo - Save
echo.
echo Can doi 2-3 phut de GitHub build xong.
echo Sau do mo: https://%GITHUB_USER%.github.io
echo =======================================================

pause