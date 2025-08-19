@echo off
title VALIS Frontend Installer
color 0A

echo ========================================
echo    🚀 VALIS Frontend Installer
echo    Professional Trading Bot Dashboard
echo ========================================
echo.

echo 🔍 Checking system requirements...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js not found!
    echo Please install Node.js from: https://nodejs.org/
    echo Make sure to check 'Add to PATH' during installation
    pause
    exit /b 1
) else (
    for /f "tokens=*" %%i in ('node --version') do echo ✅ Node.js: %%i
)

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Python not found!
    echo Please install Python from: https://python.org/
    echo Make sure to check 'Add to PATH' during installation
    pause
    exit /b 1
) else (
    for /f "tokens=*" %%i in ('python --version') do echo ✅ Python: %%i
)

echo.
echo 📦 Installing VALIS Frontend...
echo.

REM Navigate to ValidFrontend directory
if exist "ValidFrontend" (
    cd ValidFrontend
) else (
    echo ❌ ValidFrontend directory not found!
    echo Please run this script from the extracted VALIS package
    pause
    exit /b 1
)

REM Install Node.js dependencies
echo 🔧 Installing Node.js dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install Node.js dependencies
    pause
    exit /b 1
)
echo ✅ Node.js dependencies installed

REM Install Python dependencies
echo 🐍 Installing Python dependencies...
call pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo ❌ Failed to install Python dependencies
    pause
    exit /b 1
)
echo ✅ Python dependencies installed

REM Create user_bots directory
echo 📁 Creating user_bots directory...
if not exist "user_bots" mkdir user_bots
echo ✅ user_bots directory created

REM Create sample bot template
echo 🤖 Creating sample bot template...
if not exist "user_bots\sample_bot.py" (
    echo # Sample Trading Bot Template > user_bots\sample_bot.py
    echo # Copy your Python bot files here >> user_bots\sample_bot.py
    echo # VALIS will automatically detect and integrate them >> user_bots\sample_bot.py
    echo. >> user_bots\sample_bot.py
    echo class SampleBot: >> user_bots\sample_bot.py
    echo     def __init__(self): >> user_bots\sample_bot.py
    echo         self.capital = 100000 >> user_bots\sample_bot.py
    echo         self.status = "stopped" >> user_bots\sample_bot.py
    echo. >> user_bots\sample_bot.py
    echo     def get_capital(self): return self.capital >> user_bots\sample_bot.py
    echo     def get_status(self): return self.status >> user_bots\sample_bot.py
    echo ✅ Sample bot template created
) else (
    echo ✅ Sample bot template already exists
)

REM Create README for user_bots
echo 📖 Creating user_bots README...
if not exist "user_bots\README.md" (
    echo # Your Python Bots Directory > user_bots\README.md
    echo. >> user_bots\README.md
    echo This is where you place your Python trading bot files. >> user_bots\README.md
    echo. >> user_bots\README.md
    echo ## How to use: >> user_bots\README.md
    echo 1. Copy your .py bot files here >> user_bots\README.md
    echo 2. Start VALIS with start.bat >> user_bots\README.md
    echo 3. Your bots will appear automatically! >> user_bots\README.md
    echo. >> user_bots\README.md
    echo ## Example bot structure: >> user_bots\README.md
    echo ```python >> user_bots\README.md
    echo class MyBot: >> user_bots\README.md
    echo     def get_capital(self): return 100000 >> user_bots\README.md
    echo     def get_status(self): return "running" >> user_bots\README.md
    echo ``` >> user_bots\README.md
    echo ✅ user_bots README created
) else (
    echo ✅ user_bots README already exists
)

echo.
echo ========================================
echo 🎉 Installation Complete!
echo ========================================
echo.
echo ✅ VALIS Frontend installed successfully
echo ✅ Python dependencies installed
echo ✅ user_bots directory created
echo ✅ Sample bot template added
echo.
echo 🚀 Next steps:
echo 1. Copy your Python bot files to the user_bots folder
echo 2. Run start.bat to launch VALIS
echo 3. Your bots will appear automatically!
echo.
echo 📁 Your bot files go in: %CD%\user_bots\
echo.
pause 