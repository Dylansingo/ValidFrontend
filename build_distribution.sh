#!/bin/bash

echo "🚀 Building VALIS Frontend Distribution Package"
echo "================================================"
echo

# Clean previous builds
echo "🧹 Cleaning previous builds..."
rm -rf build/ dist/
echo "✅ Cleaned"

# Install dependencies
echo "📦 Installing dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi
echo "✅ Dependencies installed"

# Build the frontend
echo "🔨 Building frontend..."
npm run build
if [ $? -ne 0 ]; then
    echo "❌ Failed to build frontend"
    exit 1
fi
echo "✅ Frontend built"

# Create distribution directory
echo "📁 Creating distribution directory..."
mkdir -p dist/valis-frontend
echo "✅ Directory created"

# Copy frontend build
echo "📋 Copying frontend files..."
cp -r build/ dist/valis-frontend/
echo "✅ Frontend files copied"

# Copy Python bot integration
echo "🤖 Copying bot integration files..."
cp -r python_bot_template/ dist/valis-frontend/
echo "✅ Bot integration files copied"

# Copy enhanced install wizard
echo "⚙️  Copying enhanced install wizard..."
cp install_wizard.py dist/valis-frontend/
cp install_valis.bat dist/valis-frontend/
cp install_valis.sh dist/valis-frontend/
echo "✅ Install wizard copied"

# Copy documentation
echo "📚 Copying documentation..."
cp README.md dist/valis-frontend/
cp SETUP_GUIDE.md dist/valis-frontend/
cp USER_EXPERIENCE_GUIDE.md dist/valis-frontend/
cp DISTRIBUTION_GUIDE.md dist/valis-frontend/
echo "✅ Documentation copied"

# Make scripts executable
echo "🔧 Making scripts executable..."
chmod +x dist/valis-frontend/install_valis.sh
chmod +x dist/valis-frontend/python_bot_template/start_integration.sh
chmod +x dist/valis-frontend/python_bot_template/start_bot.sh
echo "✅ Scripts made executable"

# Create ZIP package
echo "📦 Creating ZIP package..."
cd dist
zip -r valis-frontend-v1.0.0.zip valis-frontend/
echo "✅ ZIP package created"

echo
echo "🎉 Distribution package built successfully!"
echo "📁 Location: dist/valis-frontend-v1.0.0.zip"
echo "📊 Size: $(du -h valis-frontend-v1.0.0.zip | cut -f1)"
echo
echo "🚀 Ready for distribution!"
echo
echo "📋 Package contents:"
echo "   ✅ VALIS Frontend (React dashboard)"
echo "   ✅ Enhanced Install Wizard with bot file integration"
echo "   ✅ Bot Auto-Integration System"
echo "   ✅ User Bots Directory Setup"
echo "   ✅ Cross-platform startup scripts"
echo "   ✅ Comprehensive documentation"
echo "   ✅ Sample bot templates"
echo
echo "💡 Users can now:"
echo "   1. Download and extract the ZIP"
echo "   2. Run the install wizard"
echo "   3. Copy their bot files during installation"
echo "   4. Everything runs from one place automatically!" 