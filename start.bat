@echo off
title VALIS Frontend - Trading Bot Dashboard
color 0B

echo ========================================
echo    🚀 Starting VALIS Frontend
echo    Professional Trading Bot Dashboard
echo ========================================
echo.

REM Navigate to ValidFrontend directory
if exist "ValidFrontend" (
    cd ValidFrontend
) else (
    echo ❌ ValidFrontend directory not found!
    echo Please run install.bat first
    pause
    exit /b 1
)

REM Check if user_bots directory exists
if not exist "user_bots" (
    echo ❌ user_bots directory not found!
    echo Please run install.bat first
    pause
    exit /b 1
)

echo 🔍 Checking for available ports...
echo.

REM Start with port 3000 and find available port
set /a PORT=3000
:port_check
netstat -an | findstr ":%PORT%" >nul
if %errorlevel% equ 0 (
    echo Port %PORT% is in use, trying next port...
    set /a PORT+=1
    if %PORT% gtr 3010 (
        echo ❌ No available ports found between 3000-3010
        echo Please close other applications or specify a custom port
        pause
        exit /b 1
    )
    goto port_check
)

echo ✅ Found available port: %PORT%
echo 🌐 VALIS will start on: http://localhost:%PORT%
echo.

REM Set the PORT environment variable
set PORT=%PORT%

REM Check if dependencies are installed
if not exist "node_modules" (
    echo ❌ Node.js dependencies not found!
    echo Please run install.bat first
    pause
    exit /b 1
)

echo 🚀 Starting VALIS Frontend...
echo 📱 Dashboard will open in your browser automatically
echo 💡 Press Ctrl+C to stop the server
echo.

REM Start the React development server
npm start

echo.
echo 🛑 VALIS Frontend stopped
pause 