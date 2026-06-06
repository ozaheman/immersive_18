@echo off
REM Email Backend Server Startup Script
REM This script starts the Node.js email backend on port 3000

echo.
echo ╔════════════════════════════════════════════════════════════════╗
echo ║         Email Backend Server Startup                           ║
echo ║         Urban Axis v1.0                                        ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ ERROR: Node.js is not installed or not in PATH
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo ✅ Node.js detected: 
node --version
echo.

REM Check if dependencies are installed
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo ❌ Failed to install dependencies
        pause
        exit /b 1
    )
    echo ✅ Dependencies installed
    echo.
)

REM Start the server
echo 🚀 Starting Email Backend Server...
echo.
echo Press Ctrl+C to stop the server
echo.

call node email-server.js

pause
