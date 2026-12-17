@echo off
setlocal EnableExtensions
title Ma Cave
cd /d "%~dp0"

if not exist "%~dp0.venv\Scripts\python.exe" (
    echo Le logiciel n'est pas encore installe.
    echo Lancez d'abord Installer_Ma_Cave.bat.
    pause
    exit /b 1
)

if not exist "%~dp0core\manage.py" (
    echo Le dossier core est introuvable. Verifiez l'installation.
    pause
    exit /b 1
)

pushd "%~dp0core"
"%~dp0.venv\Scripts\python.exe" manage.py migrate --noinput
if errorlevel 1 (
    popd
    echo Impossible de preparer la base de donnees.
    pause
    exit /b 1
)
popd

netstat -ano -p tcp | findstr ":8000" | findstr "LISTENING" >nul
if errorlevel 1 (
    echo Demarrage du serveur local...
    start "Ma Cave - serveur local" /D "%~dp0core" "%~dp0.venv\Scripts\python.exe" manage.py runserver 127.0.0.1:8000 --noreload
    timeout /t 3 /nobreak >nul
) else (
    echo Le serveur local est deja demarre.
)

start "" "http://127.0.0.1:8000/login/"
exit /b 0
