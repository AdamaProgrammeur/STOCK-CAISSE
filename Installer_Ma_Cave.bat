@echo off
setlocal EnableExtensions
title Installation - Ma Cave
cd /d "%~dp0"

echo ============================================================
echo  INSTALLATION DE MA CAVE
echo ============================================================
echo.

if not exist "%~dp0core\manage.py" (
    echo ERREUR : le dossier core est introuvable.
    echo Gardez ce fichier a cote du dossier core du logiciel.
    pause
    exit /b 1
)

if not exist "%~dp0.venv\Scripts\python.exe" (
    where py >nul 2>nul
    if not errorlevel 1 (
        echo Creation de l'environnement Python...
        py -3 -m venv "%~dp0.venv"
        if errorlevel 1 goto python_error
    ) else (
        where python >nul 2>nul
        if errorlevel 1 goto python_missing
        echo Creation de l'environnement Python...
        python -m venv "%~dp0.venv"
        if errorlevel 1 goto python_error
    )
)

echo Installation des composants du logiciel...
"%~dp0.venv\Scripts\python.exe" -m pip install --upgrade pip
if errorlevel 1 goto install_error
"%~dp0.venv\Scripts\python.exe" -m pip install -r "%~dp0requirements.txt"
if errorlevel 1 goto install_error

pushd "%~dp0core"
echo Preparation de la base de donnees...
"%~dp0.venv\Scripts\python.exe" manage.py migrate
if errorlevel 1 (
    popd
    goto install_error
)

echo Preparation des modes de paiement...
"%~dp0.venv\Scripts\python.exe" initialize_local.py
if errorlevel 20 (
    popd
    goto demo_database_error
)
if errorlevel 10 (
    echo.
    echo Creation du premier compte gerante ou administrateur.
    echo Choisissez un nom d'utilisateur et un mot de passe a conserver.
    "%~dp0.venv\Scripts\python.exe" manage.py createsuperuser
    if errorlevel 1 (
        popd
        goto account_error
    )
)
if errorlevel 1 (
    popd
    goto install_error
)
popd

if not exist "%~dp0assets\ma_cave.ico" (
    echo AVERTISSEMENT : l'icone assets\ma_cave.ico est absente.
)

echo Creation du raccourci sur le Bureau...
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$desktop=[Environment]::GetFolderPath('Desktop'); $shell=New-Object -ComObject WScript.Shell; $shortcut=$shell.CreateShortcut((Join-Path $desktop 'Ma Cave.lnk')); $shortcut.TargetPath='%~dp0Lancer_Ma_Cave.bat'; $shortcut.WorkingDirectory='%~dp0'; $shortcut.IconLocation='%~dp0assets\ma_cave.ico,0'; $shortcut.Description='Ouvrir la gestion locale de la cave'; $shortcut.Save()"
if errorlevel 1 (
    echo Le raccourci automatique n'a pas pu etre cree.
    echo Vous pourrez lancer Lancer_Ma_Cave.bat manuellement.
) else (
    echo Raccourci "Ma Cave" cree sur le Bureau.
)

echo.
echo Installation terminee. Lancez Ma Cave depuis le Bureau.
echo La base de donnees existante a ete conservee.
pause
exit /b 0

:python_missing
echo ERREUR : Python 3 est introuvable.
echo Installez Python 3 pour Windows, puis relancez cet installateur.
echo Pendant l'installation de Python, cochez "Add Python to PATH".
pause
exit /b 1

:python_error
echo ERREUR : impossible de creer l'environnement Python.
pause
exit /b 1

:install_error
echo ERREUR : l'installation des composants a echoue.
echo Verifiez la connexion Internet, puis relancez cet installateur.
pause
exit /b 1

:account_error
echo ERREUR : le compte n'a pas ete cree.
echo Relancez Installer_Ma_Cave.bat pour reprendre la configuration.
pause
exit /b 1

:demo_database_error
echo ERREUR : cette copie contient la base de demonstration du projet.
echo Ne la distribuez pas au client.
echo Recommencez avec une copie sans core\db.sqlite3.
echo Le fichier de base actuel a ete conserve et n'a pas ete modifie.
pause
exit /b 1
