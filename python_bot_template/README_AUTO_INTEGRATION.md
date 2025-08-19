# VALIS Auto-Integration System

## 🚀 **No More File Uploads!**

The VALIS Auto-Integration system automatically detects and integrates with your existing Python trading bots without requiring any file uploads or manual configuration.

## 📁 **Files Included**

- **`auto_integrate.py`** - Main auto-integration script
- **`start_integration.bat`** - Windows startup script
- **`start_integration.sh`** - macOS/Linux startup script

## 🔧 **How It Works**

### **1. Automatic Bot Detection**
The system scans your directory for Python files and automatically identifies which ones are trading bots by looking for:
- Trading-related keywords (capital, pnl, strategy, buy, sell, etc.)
- Bot classes and functions
- Import statements for trading libraries

### **2. Smart Integration**
- **WebSocket Integration**: Automatically creates a WebSocket server
- **Command Handling**: Responds to start/stop/pause commands from VALIS frontend
- **Real-time Updates**: Broadcasts bot status every 5 seconds
- **Automatic Reconnection**: Handles frontend connections/disconnections

### **3. Zero Code Changes**
- Your existing bot code stays exactly the same
- Integration runs alongside your bot
- No modifications to your trading logic required

## 🚀 **Quick Start**

### **Windows Users**
1. Double-click `start_integration.bat`
2. The system will automatically scan for bot files
3. Your bot will be integrated in seconds!

### **macOS/Linux Users**
1. Make the script executable: `chmod +x start_integration.sh`
2. Run: `./start_integration.sh`
3. The system will automatically scan for bot files

### **Manual Start**
```bash
# Scan current directory for bots
python auto_integrate.py --port 5001

# Specify a specific bot file
python auto_integrate.py --bot-file my_bot.py --port 5001

# Scan a different directory
python auto_integrate.py --scan-dir /path/to/bots --port 5001
```

## 📊 **What Gets Integrated**

### **Automatic Detection**
- Bot classes with `start()`, `stop()`, `pause()` methods
- Functions that handle trading logic
- Files containing trading-related keywords

### **Data Integration**
- **Capital**: Your bot's current capital
- **P&L**: Profit and loss
- **Status**: Running, stopped, paused
- **Timestamps**: Real-time updates

### **Command Support**
- `start` - Start your bot
- `stop` - Stop your bot
- `pause` - Pause your bot
- `reset` - Reset bot state

## 🔌 **Connection Details**

### **Default Settings**
- **Host**: localhost
- **Port**: 5001
- **Protocol**: WebSocket
- **Update Frequency**: Every 5 seconds

### **Customization**
```bash
# Custom host and port
python auto_integrate.py --host 0.0.0.0 --port 5002

# Specify bot file
python auto_integrate.py --bot-file /path/to/my_bot.py --port 5001
```

## 📈 **Real-Time Monitoring**

Once integrated, your bot will appear in the VALIS frontend with:

1. **Live Status**: Real-time connection status
2. **Performance Charts**: Capital and P&L over time
3. **Command Controls**: Start, stop, pause buttons
4. **Data History**: Last 100 data points
5. **Connection Info**: Host, port, and protocol details

## 🎯 **Example Output**

```
🔍 VALIS Auto-Integration Starting...
==================================================
🔍 Scanning directory: .
🎯 Found potential bot file: my_trading_bot.py
✅ Successfully integrated with bot class: TradingBot
==================================================
🚀 Starting VALIS integration server...
📡 Your bot is now accessible from the VALIS frontend!
💡 Use Ctrl+C to stop

🔌 VALIS frontend connected: client_12345
▶️  Bot started from VALIS frontend
🔌 VALIS frontend disconnected: client_12345
```

## 🚨 **Troubleshooting**

### **Common Issues**

**1. "No bot files found"**
- Make sure your Python files contain trading-related keywords
- Check that files have `.py` extension
- Verify the scan directory is correct

**2. "Auto-integration failed"**
- Check Python syntax in your bot files
- Ensure required dependencies are installed
- Look for import errors in console output

**3. "Port already in use"**
- Use a different port: `--port 5002`
- Check what's running on the current port
- Stop other services if needed

**4. "Module not found"**
- Install websockets: `pip install websockets`
- Check Python version (3.7+ required)
- Verify virtual environment activation

### **Debug Mode**
Enable detailed logging:
```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

## 🔧 **Advanced Usage**

### **Custom Integration Methods**
If the auto-detection doesn't work, you can manually specify integration points:

```python
# In your bot code
def get_capital(self):
    return self.current_capital

def get_pnl(self):
    return self.current_pnl

def get_status(self):
    return self.current_status
```

### **Multiple Bots**
Run multiple integrations on different ports:

```bash
# Bot 1
python auto_integrate.py --bot-file bot1.py --port 5001

# Bot 2
python auto_integrate.py --bot-file bot2.py --port 5002
```

### **Production Deployment**
For production use:
```bash
# Bind to all interfaces
python auto_integrate.py --host 0.0.0.0 --port 5001

# Run as background service
nohup python auto_integrate.py --port 5001 > integration.log 2>&1 &
```

## 📚 **API Reference**

### **WebSocket Messages**

**From Frontend to Bot:**
```json
{
  "type": "command",
  "command": "start"
}
```

**From Bot to Frontend:**
```json
{
  "type": "status",
  "data": {
    "capital": 100000.0,
    "pnl": 2500.0,
    "status": "running",
    "last_update": "2025-08-19T15:00:00",
    "name": "My Bot",
    "host": "localhost",
    "port": 5001
  }
}
```

## 🎉 **Benefits**

1. **Zero Setup**: Just run the script and it works
2. **No Code Changes**: Your bot stays exactly the same
3. **Real-Time Monitoring**: Live updates every 5 seconds
4. **Professional Dashboard**: Beautiful VALIS frontend
5. **Command Control**: Start/stop/pause from frontend
6. **Data History**: Track performance over time
7. **Multiple Bots**: Monitor several bots simultaneously

## 🚀 **Next Steps**

After successful integration:

1. **Open VALIS Frontend** in your browser
2. **Add Your Bot** with connection details (localhost:5001)
3. **Monitor Performance** in real-time
4. **Control Your Bot** from the dashboard
5. **View Historical Data** in performance charts

Your bot is now fully integrated with VALIS! 🎉 