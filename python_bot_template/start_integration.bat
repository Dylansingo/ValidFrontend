@echo off
echo ========================================
echo    VALIS Auto-Integration Starter
echo ========================================
echo.
echo This script will automatically integrate your existing Python bot
echo with the VALIS frontend without requiring file uploads.
echo.
echo Make sure you have Python installed and dependencies installed with:
echo pip install websockets
echo.
echo Starting auto-integration on port 5001...
echo.
echo Options:
echo - Press Enter to scan current directory for bot files
echo - Or specify a bot file: python auto_integrate.py --bot-file your_bot.py
echo.
echo ========================================
echo.

python auto_integrate.py --port 5001

pause 