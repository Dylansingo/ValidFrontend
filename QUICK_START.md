# 🚀 VALIS Quick Start Guide

**Get VALIS running in 3 simple steps!**

## 📋 **Prerequisites**

Before starting, ensure you have:
- ✅ **Node.js** v16+ installed ([Download here](https://nodejs.org/))
- ✅ **Python** v3.7+ installed ([Download here](https://python.org/))

*The installer will check these automatically and guide you if they're missing.*

## 🎯 **3-Step Setup Process**

### **Step 1: Download & Extract**
1. Download the VALIS ZIP package
2. Extract to any folder on your computer
3. You should see a folder structure like:
   ```
   VALIS/
   ├── ValidFrontend/
   ├── install.bat (Windows)
   ├── install.sh (macOS/Linux)
   ├── start.bat (Windows)
   ├── start.sh (macOS/Linux)
   └── requirements.txt
   ```

### **Step 2: Run the Installer**
**Windows:**
- Double-click `install.bat`
- Wait for installation to complete

**macOS/Linux:**
- Open terminal in the extracted folder
- Run: `chmod +x install.sh && ./install.sh`

**What the installer does:**
- ✅ Checks system requirements
- ✅ Installs Node.js dependencies
- ✅ Installs Python dependencies
- ✅ Creates user_bots directory
- ✅ Sets up sample bot template

### **Step 3: Start VALIS**
**Windows:**
- Double-click `start.bat`

**macOS/Linux:**
- Run: `./start.sh`

**What happens:**
- 🚀 VALIS starts automatically
- 🌐 Browser opens to dashboard
- 🤖 Your bots appear automatically
- 📊 Real-time monitoring begins

## 🤖 **Adding Your Python Bots**

### **Option 1: During Installation**
The installer automatically creates a `user_bots/` directory with helpful templates.

### **Option 2: After Installation**
1. Copy your Python bot files to `ValidFrontend/user_bots/`
2. Restart VALIS (optional - auto-detection works)
3. Your bots appear in the dashboard automatically!

### **Bot Requirements**
Your Python bot class needs these methods:
```python
class MyBot:
    def get_capital(self): return 100000    # Current capital
    def get_status(self): return "running"  # Bot status
    def get_pnl(self): return 0            # Profit/Loss (optional)
```

## 🎮 **Using the Dashboard**

### **Automatic Features**
- ✅ **Bot Discovery**: Bots appear automatically
- ✅ **Real-time Data**: Live updates every 5 seconds
- ✅ **Performance Charts**: Capital and P&L over time
- ✅ **Bot Control**: Start/stop/pause from dashboard

### **Dashboard Sections**
- **Bot Overview**: See all your bots at a glance
- **Performance Charts**: Monitor capital and P&L trends
- **Bot Management**: Control individual bots
- **Settings**: Configure VALIS preferences

## 🔧 **Troubleshooting**

### **Common Issues**

**❌ "Port already in use"**
- VALIS automatically finds available ports
- Check the console output for the actual port used

**❌ "Dependencies not found"**
- Run the installer again
- Ensure Node.js and Python are in your PATH

**❌ "Bot not appearing"**
- Check Python syntax in your bot files
- Ensure bot class has required methods
- Check the VALIS console for error messages

**❌ "Installation failed"**
- Check system requirements
- Ensure you have admin/installer permissions
- Try running as administrator (Windows)

### **Getting Help**
1. Check the console output for error messages
2. Review the troubleshooting section
3. Check bot file syntax
4. Create a GitHub issue with details

## 📁 **Directory Structure After Installation**

```
ValidFrontend/
├── src/                    # React source code
├── public/                 # Static assets
├── node_modules/           # Node.js dependencies
├── user_bots/              # YOUR PYTHON BOTS HERE! 🎯
│   ├── sample_bot.py      # Sample template
│   ├── README.md          # Bot integration guide
│   └── your_bot.py        # Your actual bot files
├── package.json            # Node.js configuration
└── requirements.txt        # Python dependencies
```

## 🚀 **Advanced Usage**

### **Multiple Bots**
- Place multiple Python files in `user_bots/`
- Each bot gets its own monitoring panel
- Control all bots from one dashboard

### **Custom Ports**
- VALIS automatically finds available ports
- Starts with 3000, then tries 3001, 3002, etc.
- Port is displayed in console output

### **Hot Reloading**
- Add new bot files while VALIS is running
- Bots are detected automatically
- No need to restart VALIS

## 🎉 **You're Ready!**

**Congratulations! You now have a professional trading bot dashboard that:**
- ✅ **Runs everything from one place**
- ✅ **Automatically detects your bots**
- ✅ **Provides real-time monitoring**
- ✅ **Requires zero configuration**
- ✅ **Works across all platforms**

## 📚 **Next Steps**

- **Explore the Dashboard**: Familiarize yourself with all features
- **Add More Bots**: Copy additional bot files to `user_bots/`
- **Customize**: Modify dashboard settings and preferences
- **Scale Up**: Run multiple bots simultaneously
- **Share**: Tell other traders about VALIS!

---

**Happy Trading! 🚀📈**

*Need help? Check the main README.md or create a GitHub issue.* 