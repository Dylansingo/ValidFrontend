#!/bin/bash

echo "========================================"
echo "    🚀 VALIS Frontend Installer"
echo "========================================"
echo ""
echo "This will install VALIS Frontend and bot integration"
echo "on your system automatically."
echo ""
echo "Requirements:"
echo "- Python 3.7+ installed"
echo "- Node.js 16+ installed"
echo ""
echo "Press Enter to continue or Ctrl+C to cancel..."
read

echo ""
echo "Starting installation..."
echo ""

# Check if Python is available
if command -v python3 &> /dev/null; then
    python3 install_wizard.py
elif command -v python &> /dev/null; then
    python install_wizard.py
else
    echo "❌ Python not found. Please install Python 3.7+ first."
    exit 1
fi

if [ $? -eq 0 ]; then
    echo ""
    echo "========================================"
    echo "    ✅ Installation completed!"
    echo "========================================"
    echo ""
    echo "VALIS has been installed to your home directory."
    echo "Check the INSTALLATION_README.md for next steps."
    echo ""
else
    echo ""
    echo "========================================"
    echo "    ❌ Installation failed!"
    echo "========================================"
    echo ""
    echo "Please check the error messages above."
    echo "Make sure Python and Node.js are installed."
    echo ""
fi

echo "Press Enter to exit..."
read 