@echo off
rem Nhap dup, hoac keo tha thu muc web vao file nay. Xem HUONG-DAN.md
setlocal
chcp 65001 >nul
title Deploy web len GitHub Pages
set "PYTHONUTF8=1"
call :find
if defined PY goto run

echo May chua co Python 3.9 tro len.
where winget >nul 2>nul
if errorlevel 1 goto manual
choice /c CK /m "Cai Python ngay bang winget? C = co, K = khong"
if errorlevel 2 goto manual
winget install --id Python.Python.3.13 -e --source winget --scope user
call :find
if defined PY goto run
echo Neu vua cai xong, hay dong cua so nay roi mo lai deploy.bat
pause
exit /b 1

:manual
echo Tai Python tai https://www.python.org/downloads/ , khi cai tich "Add python.exe to PATH", roi chay lai file nay.
pause
exit /b 1

:run
%PY% "%~dp0deploy.py" %*
set "code=%errorlevel%"
echo.
pause
exit /b %code%

:find
rem Chay thu that su, vi lenh "python" co san cua Windows chi mo Microsoft Store
set "PY="
py -3 -c "import sys; sys.exit(sys.version_info < (3, 9))" >nul 2>nul && set "PY=py -3" && exit /b 0
python -c "import sys; sys.exit(sys.version_info < (3, 9))" >nul 2>nul && set "PY=python" && exit /b 0
for /d %%d in ("%LocalAppData%\Programs\Python\Python3*") do if exist "%%d\python.exe" set PY="%%d\python.exe"
exit /b 0
