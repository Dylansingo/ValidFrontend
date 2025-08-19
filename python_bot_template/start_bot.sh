#!/bin/bash

echo "Starting VALIS Trading Bot..."
echo ""
echo "Make sure you have Python installed and dependencies installed with:"
echo "pip install -r requirements.txt"
echo ""
echo "Starting bot on port 5001..."
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "Python 3 not found. Please install Python 3.7+ first."
    exit 1
fi

# Check if requirements are installed
if ! python3 -c "import websockets" &> /dev/null; then
    echo "Dependencies not installed. Installing now..."
    pip3 install -r requirements.txt
fi

# Start the bot
python3 valis_bot.py --port 5001 