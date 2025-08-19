#!/bin/bash

echo "========================================"
echo "    🚀 Starting VALIS Frontend"
echo "    Professional Trading Bot Dashboard"
echo "========================================"
echo

# Navigate to ValidFrontend directory
if [ -d "ValidFrontend" ]; then
    cd ValidFrontend
else
    echo "❌ ValidFrontend directory not found!"
    echo "Please run ./install.sh first"
    exit 1
fi

# Check if user_bots directory exists
if [ ! -d "user_bots" ]; then
    echo "❌ user_bots directory not found!"
    echo "Please run ./install.sh first"
    exit 1
fi

echo "🔍 Checking for available ports..."
echo

# Start with port 3000 and find available port
PORT=3000
while [ $PORT -le 3010 ]; do
    if ! lsof -Pi :$PORT -sTCP:LISTEN -t >/dev/null 2>&1; then
        echo "✅ Found available port: $PORT"
        echo "🌐 VALIS will start on: http://localhost:$PORT"
        echo
        break
    else
        echo "Port $PORT is in use, trying next port..."
        PORT=$((PORT + 1))
    fi
done

if [ $PORT -gt 3010 ]; then
    echo "❌ No available ports found between 3000-3010"
    echo "Please close other applications or specify a custom port"
    exit 1
fi

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "❌ Node.js dependencies not found!"
    echo "Please run ./install.sh first"
    exit 1
fi

echo "🚀 Starting VALIS Frontend..."
echo "📱 Dashboard will open in your browser automatically"
echo "💡 Press Ctrl+C to stop the server"
echo

# Set the PORT environment variable and start the React development server
export PORT=$PORT
npm start

echo
echo "🛑 VALIS Frontend stopped" 