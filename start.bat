@echo off
REM RDP Central - One-Click Launcher
REM This script checks for Node.js, installs dependencies, and starts the server

echo.
echo ========================================
echo   RDP Central - Quick Start
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed!
    echo.
    echo Please download and install Node.js from:
    echo https://nodejs.org/en/download
    echo.
    echo After installation, restart this script.
    pause
    exit /b 1
)

REM Display Node version
echo [OK] Node.js detected:
node --version
echo.

REM Check if node_modules exists
if not exist "node_modules\" (
    echo [SETUP] First-time setup - installing dependencies...
    echo This will take 30-60 seconds...
    echo.
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo [ERROR] Failed to install dependencies!
        pause
        exit /b 1
    )
    echo.
    echo [OK] Dependencies installed successfully!
    echo.
)

REM Start MeshCentral
echo ========================================
echo   Starting RDP Central Server...
echo ========================================
echo.
echo Server will be available at:
echo   https://localhost
echo.
echo Press Ctrl+C to stop the server
echo.
echo ----------------------------------------
echo.

node meshcentral

REM If the server exits, pause so user can see any error messages
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Server stopped with an error!
    pause
)
