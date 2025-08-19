#!/bin/bash

echo "========================================"
echo "    VALIS Auto-Integration Starter"
echo "========================================"
echo ""
echo "This script will automatically integrate your existing Python bot"
echo "with the VALIS frontend without requiring file uploads."
echo ""
echo "Make sure you have Python installed and dependencies installed with:"
echo "pip install websockets"
echo ""
echo "Starting auto-integration on port 5001..."
echo ""
echo "Options:"
echo "- Press Enter to scan current directory for bot files"
echo "- Or specify a bot file: python3 auto_integrate.py --bot-file your_bot.py"
echo ""
echo "========================================"
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "Python 3 not found. Please install Python 3.7+ first."
    exit 1
fi

# Check if requirements are installed
if ! python3 -c "import websockets" &> /dev/null; then
    echo "Dependencies not installed. Installing now..."
    pip3 install websockets
fi

# Start the auto-integration
python3 auto_integrate.py --port 5001 