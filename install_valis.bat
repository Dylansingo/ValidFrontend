@echo off
title VALIS Frontend Installer
color 0A

echo ========================================
echo    🚀 VALIS Frontend Installer
echo ========================================
echo.
echo This will install VALIS Frontend and bot integration
echo on your system automatically.
echo.
echo Requirements:
echo - Python 3.7+ installed
echo - Node.js 16+ installed
echo.
echo Press any key to continue or Ctrl+C to cancel...
pause >nul

echo.
echo Starting installation...
echo.

python install_wizard.py

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo    ✅ Installation completed!
    echo ========================================
    echo.
    echo VALIS has been installed to your home directory.
    echo Check the INSTALLATION_README.md for next steps.
    echo.
    pause
) else (
    echo.
    echo ========================================
    echo    ❌ Installation failed!
    echo ========================================
    echo.
    echo Please check the error messages above.
    echo Make sure Python and Node.js are installed.
    echo.
    pause
) 