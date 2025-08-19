@echo off
title VALIS Frontend Distribution Builder
color 0A

echo 🚀 Building VALIS Frontend Distribution Package
echo ================================================
echo.

REM Clean previous builds
echo 🧹 Cleaning previous builds...
if exist build rmdir /s /q build
if exist dist rmdir /s /q dist
echo ✅ Cleaned

REM Install dependencies
echo 📦 Installing dependencies...
call npm install
if %ERRORLEVEL% neq 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)
echo ✅ Dependencies installed

REM Build the frontend
echo 🔨 Building frontend...
call npm run build
if %ERRORLEVEL% neq 0 (
    echo ❌ Failed to build frontend
    pause
    exit /b 1
)
echo ✅ Frontend built

REM Create distribution directory
echo 📁 Creating distribution directory...
mkdir dist\valis-frontend
echo ✅ Directory created

REM Copy frontend build
echo 📋 Copying frontend files...
xcopy "build" "dist\valis-frontend\build" /e /i /q
echo ✅ Frontend files copied

REM Copy Python bot integration
echo 🤖 Copying bot integration files...
xcopy "python_bot_template" "dist\valis-frontend\python_bot_template" /e /i /q
echo ✅ Bot integration files copied

REM Copy enhanced install wizard
echo ⚙️  Copying enhanced install wizard...
copy "install_wizard.py" "dist\valis-frontend\"
copy "install_valis.bat" "dist\valis-frontend\"
copy "install_valis.sh" "dist\valis-frontend\"
echo ✅ Install wizard copied

REM Copy documentation
echo 📚 Copying documentation...
copy "README.md" "dist\valis-frontend\"
copy "SETUP_GUIDE.md" "dist\valis-frontend\"
copy "USER_EXPERIENCE_GUIDE.md" "dist\valis-frontend\"
copy "DISTRIBUTION_GUIDE.md" "dist\valis-frontend\"
echo ✅ Documentation copied

REM Create ZIP package using PowerShell
echo 📦 Creating ZIP package...
powershell -command "Compress-Archive -Path 'dist\valis-frontend' -DestinationPath 'dist\valis-frontend-v1.0.0.zip' -Force"
echo ✅ ZIP package created

echo.
echo 🎉 Distribution package built successfully!
echo 📁 Location: dist\valis-frontend-v1.0.0.zip
echo.
echo 🚀 Ready for distribution!
echo.
echo 📋 Package contents:
echo    ✅ VALIS Frontend (React dashboard)
echo    ✅ Enhanced Install Wizard with bot file integration
echo    ✅ Bot Auto-Integration System
echo    ✅ User Bots Directory Setup
echo    ✅ Cross-platform startup scripts
echo    ✅ Comprehensive documentation
echo    ✅ Sample bot templates
echo.
echo 💡 Users can now:
echo    1. Download and extract the ZIP
echo    2. Run the install wizard
echo    3. Copy their bot files during installation
echo    4. Everything runs from one place automatically!
echo.
pause 