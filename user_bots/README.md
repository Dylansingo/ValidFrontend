# 🤖 Your Python Bots Directory

This is where you place your Python trading bot files for VALIS integration.

## 📁 How to Use

### **1. Copy Your Bot Files**
Simply copy your Python bot files (`.py`) into this directory. VALIS will automatically detect and integrate them.

### **2. Start VALIS**
Run the start script and your bots will appear in the dashboard automatically!

### **3. Monitor and Control**
Use the VALIS dashboard to monitor and control your bots in real-time.

## 🎯 Bot Integration Requirements

For full integration, your bot class should have these methods:

```python
class MyTradingBot:
    def __init__(self):
        self.capital = 100000
        self.status = "stopped"
        self.pnl = 0
    
    def get_capital(self):
        """Return current capital"""
        return self.capital
    
    def get_status(self):
        """Return bot status (running/stopped/paused)"""
        return self.status
    
    def get_pnl(self):
        """Return current profit/loss (optional)"""
        return self.pnl
    
    # Optional: Bot control methods
    def start(self):
        """Start the bot"""
        self.status = "running"
    
    def stop(self):
        """Stop the bot"""
        self.status = "stopped"
    
    def pause(self):
        """Pause the bot"""
        self.status = "paused"
```

## 📝 Example Bot Files

### **Simple Bot (Basic Integration)**
```python
# simple_bot.py
class SimpleBot:
    def __init__(self):
        self.capital = 50000
        self.status = "running"
    
    def get_capital(self): return self.capital
    def get_status(self): return self.status
```

### **Advanced Bot (Full Integration)**
```python
# advanced_bot.py
import time
import random

class AdvancedBot:
    def __init__(self):
        self.capital = 100000
        self.status = "stopped"
        self.pnl = 0
        self.trades = []
    
    def get_capital(self): return self.capital
    def get_status(self): return self.status
    def get_pnl(self): return self.pnl
    
    def start(self):
        self.status = "running"
        print("Bot started")
    
    def stop(self):
        self.status = "stopped"
        print("Bot stopped")
    
    def simulate_trading(self):
        if self.status == "running":
            change = random.uniform(-0.01, 0.01)
            self.capital *= (1 + change)
            self.pnl = self.capital - 100000
```

## 🔧 Integration Features

VALIS automatically provides:
- ✅ **Real-time monitoring** of capital, P&L, and status
- ✅ **Bot control** (start/stop/pause) from dashboard
- ✅ **Performance charts** with historical data
- ✅ **Multiple bot support** simultaneously
- ✅ **Automatic detection** of new bot files

## 📊 Supported Data Types

- **Capital**: Numeric values (float/int)
- **P&L**: Numeric values (float/int)
- **Status**: String values ("running", "stopped", "paused")
- **Custom Data**: Any additional attributes your bot provides

## 🚀 Getting Started

1. **Copy your bot files** to this directory
2. **Ensure your bot class** has the required methods
3. **Start VALIS** using the start script
4. **Your bots will appear** automatically in the dashboard

## 💡 Tips for Best Integration

- **Use descriptive class names** for easy identification
- **Include error handling** in your bot methods
- **Provide meaningful status values** for better monitoring
- **Update data regularly** for real-time dashboard updates

## 🔍 Troubleshooting

### **Bot Not Appearing?**
- Check that your bot file has a `.py` extension
- Ensure your bot class has the required methods
- Verify Python syntax is correct
- Check the VALIS console for error messages

### **Integration Issues?**
- Make sure your bot methods return the expected data types
- Check that your bot class is properly defined
- Verify no syntax errors in your Python files

## 📚 Additional Resources

- **VALIS Documentation**: Check the main README.md
- **Sample Bots**: See the sample_bot.py template
- **Integration Guide**: Review the auto-integration documentation

---

**Happy Trading! 🚀**

*This directory is managed by VALIS Frontend* 