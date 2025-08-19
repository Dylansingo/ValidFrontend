# 🚀 VALIS Trading Monitor - User Guide

## 📋 Table of Contents
1. [Getting Started](#getting-started)
2. [Adding Your First Bot](#adding-your-first-bot)
3. [Python Bot Integration](#python-bot-integration)
4. [Monitoring and Control](#monitoring-and-control)
5. [Settings and Customization](#settings-and-customization)
6. [Troubleshooting](#troubleshooting)

---

## 🎯 Getting Started

### Prerequisites
- **Desktop App**: VALIS Trading Monitor (already running)
- **Python Bot**: Your existing trading bot or the example framework
- **Python 3.7+**: For bot integration

### First Launch
1. **Start the desktop app** - It will open with a dark theme by default
2. **Navigate to Dashboard** - You'll see an empty dashboard with "Add Your First Bot" button
3. **Add a bot** - Click the button to start integrating your first trading bot

---

## 🤖 Adding Your First Bot

### Method 1: Using the Desktop App (Recommended)

1. **Click "Add Bot"** from the Dashboard or Bot Manager
2. **Fill in bot details**:
   - **Name**: Your bot's display name (e.g., "BTC Trend Bot")
   - **Strategy**: Trading strategy type
   - **Initial Capital**: Starting capital amount
   - **Exchange**: Trading exchange name
   - **Symbol**: Trading pair (e.g., BTC/USDT)

3. **Configure connection**:
   - **Protocol**: Choose WebSocket (recommended) or HTTP
   - **Host**: Usually `localhost` for local bots
   - **Port**: Available port (default: 5000)

4. **Click "Add Bot"** - The bot will appear in your dashboard

### Method 2: Direct Python Integration

If you prefer to integrate directly in your Python code:

```python
from valis_bot_framework import VALISBot

# Create bot instance
bot = VALISBot(
    name="My Trading Bot",
    strategy="trend-following",
    host="localhost",
    port=5000,
    exchange="binance",
    symbol="BTC/USDT"
)

# Start the integration server
bot.start()

# Update status whenever your bot data changes
bot.update_status(
    capital=10000.0,
    pnl=250.0,
    current_price=50000.0,
    status="running"
)
```

---

## 🐍 Python Bot Integration

### Quick Start (5 minutes)

1. **Install the framework**:
   ```bash
   cd examples
   pip install -r requirements.txt
   ```

2. **Run the example bot**:
   ```bash
   python valis_bot_framework.py
   ```

3. **Add the bot in the desktop app** with these settings:
   - Protocol: `ws`
   - Host: `localhost`
   - Port: `5000`

### Integrating with Existing Bots

#### Option A: Minimal Integration
Add just a few lines to your existing bot:

```python
from valis_bot_framework import VALISBot

# Initialize VALIS integration
valis_bot = VALISBot(
    name="My Existing Bot",
    strategy="your-strategy",
    port=5001  # Use different port if 5000 is busy
)

# Start VALIS server
valis_bot.start()

# In your main trading loop, update status:
while trading:
    # Your existing trading logic here
    
    # Update VALIS status
    valis_bot.update_status(
        capital=current_capital,
        pnl=current_pnl,
        current_price=current_price,
        status="running"
    )
    
    time.sleep(5)  # Update every 5 seconds
```

#### Option B: Full Integration
For more control, use the callback system:

```python
def on_status_update(status):
    """Custom callback when status is updated"""
    print(f"Bot {status.name} updated: ${status.capital:,.2f} | P&L: ${status.pnl:,.2f}")
    
    # You can add custom logic here
    if status.pnl < -1000:
        print("Warning: Large loss detected!")

# Set the callback
valis_bot.set_status_update_callback(on_status_update)
```

### Supported Data Fields

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| `capital` | float | Current capital | ✅ |
| `current_price` | float | Asset price | ✅ |
| `pnl` | float | Profit/Loss | ✅ |
| `status` | string | Bot status (running/paused/stopped) | ✅ |
| `trades_count` | int | Number of trades | ❌ |
| `win_rate` | float | Win rate percentage | ❌ |
| `max_drawdown` | float | Maximum drawdown | ❌ |

---

## 📊 Monitoring and Control

### Dashboard Features
- **Real-time Updates**: See live capital, P&L, and status changes
- **Performance Charts**: Visual representation of your bot's performance
- **Quick Actions**: Start, pause, or stop bots directly from the dashboard

### Bot Manager Features
- **Detailed View**: See all bot information in a table format
- **Search & Filter**: Find specific bots quickly
- **Bulk Actions**: Control multiple bots at once
- **Status Monitoring**: Real-time connection status

### Bot Control Commands
- **Start**: Resume trading operations
- **Pause**: Temporarily stop trading (preserves state)
- **Stop**: Completely stop trading (resets state)

---

## ⚙️ Settings and Customization

### Theme Settings
- **Dark Mode**: Default theme, easy on the eyes
- **Light Mode**: Bright theme for daytime use
- **Auto**: Follows your system preference

### Connection Settings
- **Auto-connect**: Automatically connect to bots on startup
- **Timeout**: Connection timeout in seconds
- **Retry Attempts**: Number of connection retries

### Trading Preferences
- **Default Risk Level**: Set default risk for new bots
- **Max Drawdown**: Automatic stop-loss percentage
- **Stop Loss**: Enable/disable automatic stop-loss

### Data Management
- **Retention**: How long to keep historical data
- **Backup**: Automatic backup settings
- **Export**: Choose export format (CSV, JSON, Excel)

---

## 🔧 Troubleshooting

### Common Issues

#### Bot Won't Connect
1. **Check port availability**: Make sure the port isn't used by another application
2. **Verify firewall**: Ensure the port is open in your firewall
3. **Check bot status**: Make sure your Python bot is running
4. **Test connection**: Try connecting with a simple WebSocket client

#### No Data Updates
1. **Check bot integration**: Ensure `update_status()` is being called
2. **Verify connection**: Check if the bot shows as "connected" in the app
3. **Check logs**: Look at your Python bot's console output
4. **Test manually**: Try the HTTP endpoint directly

#### App Won't Start
1. **Check dependencies**: Run `npm install` to ensure all packages are installed
2. **Check ports**: Make sure port 3000 is available for React
3. **Check logs**: Look for error messages in the terminal
4. **Restart**: Try closing and reopening the application

### Debug Mode

Enable debug logging in your Python bot:

```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

### Testing Connections

Test WebSocket connection:
```bash
# Install wscat
npm install -g wscat

# Connect to your bot
wscat -c ws://localhost:5000
```

Test HTTP connection:
```bash
# Test status endpoint
curl http://localhost:5000/status

# Test command endpoint
curl -X POST http://localhost:5000/command \
  -H "Content-Type: application/json" \
  -d '{"type": "get_status"}'
```

---

## 📚 Advanced Usage

### Multiple Bots
You can run multiple bots on different ports:

```python
# Bot 1
bot1 = VALISBot(name="BTC Bot", port=5000)
bot1.start()

# Bot 2
bot2 = VALISBot(name="ETH Bot", port=5001)
bot2.start()

# Bot 3
bot3 = VALISBot(name="ADA Bot", port=5002)
bot3.start()
```

### Custom Protocols
Extend the framework for custom protocols:

```python
class CustomBot(VALISBot):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.custom_data = {}
    
    def update_custom_data(self, data):
        self.custom_data.update(data)
        # Include in status updates
        self.update_status()
```

### Production Deployment
For production use:

1. **Use SSL**: Set protocol to `wss` or `https`
2. **Authentication**: Add API key validation
3. **Rate Limiting**: Implement request throttling
4. **Monitoring**: Add health checks and alerts

---

## 🆘 Getting Help

### Documentation
- **README.md**: Project overview and setup
- **examples/**: Working examples and templates
- **USER_GUIDE.md**: This comprehensive guide

### Support
- **GitHub Issues**: Report bugs or request features
- **Discussions**: Ask questions and share solutions
- **Examples**: Check the examples folder for working code

### Contributing
We welcome contributions! See CONTRIBUTING.md for guidelines.

---

## 🎉 Success Checklist

- [ ] Desktop app is running
- [ ] Python bot integration is working
- [ ] Bot appears in dashboard
- [ ] Real-time updates are working
- [ ] Bot controls (start/pause/stop) work
- [ ] Theme switching works
- [ ] Settings are saved
- [ ] Multiple bots can be added
- [ ] Performance charts show data

---

**Happy Trading! 🚀📈**

If you have any questions or need help, don't hesitate to reach out through GitHub issues or discussions. 