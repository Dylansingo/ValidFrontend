#!/bin/bash

echo "========================================"
echo "    🚀 VALIS Frontend Installer"
echo "    Professional Trading Bot Dashboard"
echo "========================================"
echo

echo "🔍 Checking system requirements..."
echo

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found!"
    echo "Please install Node.js from: https://nodejs.org/"
    echo "Or use your package manager:"
    echo "  Ubuntu/Debian: sudo apt install nodejs npm"
    echo "  macOS: brew install node"
    exit 1
else
    echo "✅ Node.js: $(node --version)"
fi

# Check if Python is installed
if ! command -v python3 &> /dev/null && ! command -v python &> /dev/null; then
    echo "❌ Python not found!"
    echo "Please install Python from: https://python.org/"
    echo "Or use your package manager:"
    echo "  Ubuntu/Debian: sudo apt install python3 python3-pip"
    echo "  macOS: brew install python"
    exit 1
else
    if command -v python3 &> /dev/null; then
        echo "✅ Python: $(python3 --version)"
    else
        echo "✅ Python: $(python --version)"
    fi
fi

echo
echo "📦 Installing VALIS Frontend..."
echo

# Navigate to ValidFrontend directory
if [ -d "ValidFrontend" ]; then
    cd ValidFrontend
else
    echo "❌ ValidFrontend directory not found!"
    echo "Please run this script from the extracted VALIS package"
    exit 1
fi

# Install Node.js dependencies
echo "🔧 Installing Node.js dependencies..."
if npm install; then
    echo "✅ Node.js dependencies installed"
else
    echo "❌ Failed to install Node.js dependencies"
    exit 1
fi

# Install Python dependencies
echo "🐍 Installing Python dependencies..."
if command -v python3 &> /dev/null; then
    if python3 -m pip install -r requirements.txt; then
        echo "✅ Python dependencies installed"
    else
        echo "❌ Failed to install Python dependencies"
        exit 1
    fi
else
    if python -m pip install -r requirements.txt; then
        echo "✅ Python dependencies installed"
    else
        echo "❌ Failed to install Python dependencies"
        exit 1
    fi
fi

# Create user_bots directory
echo "📁 Creating user_bots directory..."
mkdir -p user_bots
echo "✅ user_bots directory created"

# Create sample bot template
echo "🤖 Creating sample bot template..."
if [ ! -f "user_bots/sample_bot.py" ]; then
    cat > user_bots/sample_bot.py << 'EOF'
# Sample Trading Bot Template
# Copy your Python bot files here
# VALIS will automatically detect and integrate them

class SampleBot:
    def __init__(self):
        self.capital = 100000
        self.status = "stopped"
    
    def get_capital(self): 
        return self.capital
    
    def get_status(self): 
        return self.status
EOF
    echo "✅ Sample bot template created"
else
    echo "✅ Sample bot template already exists"
fi

# Create README for user_bots
echo "📖 Creating user_bots README..."
if [ ! -f "user_bots/README.md" ]; then
    cat > user_bots/README.md << 'EOF'
# Your Python Bots Directory

This is where you place your Python trading bot files.

## How to use:
1. Copy your .py bot files here
2. Start VALIS with ./start.sh
3. Your bots will appear automatically!

## Example bot structure:
```python
class MyBot:
    def get_capital(self): 
        return 100000
    
    def get_status(self): 
        return "running"
```

## Integration requirements:
Your bot class should have these methods for full integration:
- `get_capital()` - Returns current capital
- `get_status()` - Returns bot status (running/stopped/paused)
- `get_pnl()` - Returns profit/loss (optional)
EOF
    echo "✅ user_bots README created"
else
    echo "✅ user_bots README already exists"
fi

# Make start script executable
echo "🔧 Making start script executable..."
chmod +x start.sh
echo "✅ Start script made executable"

echo
echo "========================================"
echo "🎉 Installation Complete!"
echo "========================================"
echo
echo "✅ VALIS Frontend installed successfully"
echo "✅ Python dependencies installed"
echo "✅ user_bots directory created"
echo "✅ Sample bot template added"
echo
echo "🚀 Next steps:"
echo "1. Copy your Python bot files to the user_bots folder"
echo "2. Run ./start.sh to launch VALIS"
echo "3. Your bots will appear automatically!"
echo
echo "📁 Your bot files go in: $(pwd)/user_bots/"
echo
echo "💡 To start VALIS, run: ./start.sh" 