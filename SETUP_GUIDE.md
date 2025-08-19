# VALIS Trading System Setup Guide

## Overview

VALIS is a trading bot monitoring system that consists of:
1. **Frontend Application** - React-based web interface for monitoring bots
2. **Python Bot Template** - Ready-to-use trading bot that connects to the frontend

## Quick Start

### 1. Start the Python Bot

**Option A: Using the startup scripts**
- **Windows**: Double-click `start_bot.bat`
- **macOS/Linux**: Run `./start_bot.sh` in terminal

**Option B: Manual start**
```bash
cd python_bot_template
pip install -r requirements.txt
python valis_bot.py --port 5001
```

You should see:
```
VALIS Bot 'VALIS Bot' started on ws://localhost:5001
Connect your VALIS Frontend to this bot
```

### 2. Start the Frontend

```bash
npm install
npm start
```

The frontend will open at `http://localhost:3000`

### 3. Connect the Bot

1. Go to **Bot Manager** in the frontend
2. Click **Add Bot**
3. Fill in the details:
   - **Name**: My Trading Bot
   - **Host**: localhost
   - **Port**: 5001
   - **Protocol**: ws
4. Click **Add Monitor**

## Detailed Setup

### Frontend Requirements

- Node.js 16+
- npm or yarn

### Python Bot Requirements

- Python 3.7+
- websockets library

### Installation Commands

**Frontend:**
```bash
git clone <repository-url>
cd "VALIS Front end"
npm install
npm start
```

**Python Bot:**
```bash
cd python_bot_template
pip install -r requirements.txt
```

## Configuration

### Bot Configuration

The Python bot can be configured with command line arguments:

```bash
python valis_bot.py --host localhost --port 5001 --name "My Bot"
```

**Default Settings:**
- Host: localhost
- Port: 5001
- Name: VALIS Bot
- Update Interval: 5 seconds

### Frontend Configuration

The frontend automatically saves bot configurations in localStorage and will reconnect to saved bots on startup.

## Multiple Bots

You can run multiple bots on different ports:

**Terminal 1:**
```bash
python valis_bot.py --port 5001 --name "Bot 1"
```

**Terminal 2:**
```bash
python valis_bot.py --port 5002 --name "Bot 2"
```

**Terminal 3:**
```bash
python valis_bot.py --port 5003 --name "Bot 3"
```

Then add each bot in the frontend with their respective ports.

## Troubleshooting

### Common Issues

**1. Port Already in Use**
```
Error: Port 5001 is already in use on localhost
```
**Solution**: Use a different port
```bash
python valis_bot.py --port 5002
```

**2. WebSocket Connection Failed**
```
WebSocket connection to 'ws://localhost:5001/' failed
```
**Solutions**:
- Check if the Python bot is running
- Verify the port number matches
- Check firewall settings

**3. Dependencies Missing**
```
ModuleNotFoundError: No module named 'websockets'
```
**Solution**: Install dependencies
```bash
pip install -r requirements.txt
```

**4. Frontend Won't Start**
```
Error: listen EADDRINUSE: address already in use :::3000
```
**Solution**: Use a different port
```bash
PORT=3001 npm start
```

### Debug Mode

**Python Bot:**
```bash
python valis_bot.py --port 5001 --debug
```

**Frontend:**
Open browser developer tools (F12) and check the Console tab for error messages.

## Advanced Configuration

### Custom Trading Strategies

Modify the `simulate_trading()` method in `valis_bot.py` to implement your own trading logic:

```python
def simulate_trading(self):
    """Your custom trading strategy here"""
    # Example: Mean reversion strategy
    if self.capital > 105000:
        # Sell when overvalued
        self.capital *= 0.99
    elif self.capital < 95000:
        # Buy when undervalued
        self.capital *= 1.01
    
    self.pnl = self.capital - 100000.0
```

### Real Trading Integration

Replace the simulation with real trading API calls:

```python
def execute_real_trade(self, symbol, side, quantity):
    """Execute real trade via your broker's API"""
    # Implement your broker's API calls here
    pass
```

### Custom Data Feeds

Add real market data:

```python
async def get_market_data(self):
    """Fetch real market data"""
    # Implement your data provider API calls
    pass
```

## Security Considerations

### Development Environment
- Default configuration binds to localhost only
- No authentication required (for development)

### Production Environment
- Implement proper authentication
- Use SSL/TLS for secure connections
- Validate all incoming commands
- Restrict network access
- Monitor for suspicious activity

## Performance Tuning

### Bot Performance
- Adjust `update_interval` for faster/slower updates
- Optimize trading algorithm complexity
- Use connection pooling for multiple clients

### Frontend Performance
- Reduce update frequency for many bots
- Implement data pagination for large datasets
- Use WebSocket compression if needed

## Monitoring and Logging

### Bot Logs
The Python bot logs all activities to the console. For production, consider:
- File-based logging
- Log rotation
- Remote logging services

### Frontend Monitoring
- Connection status dashboard
- Real-time performance metrics
- Error tracking and reporting

## Support and Community

### Getting Help
1. Check the troubleshooting section
2. Review console logs and error messages
3. Verify all requirements are met
4. Test with the default configuration first

### Contributing
- Report bugs with detailed error messages
- Suggest improvements
- Share custom trading strategies
- Help improve documentation

## Next Steps

After getting the basic system running:

1. **Customize the trading strategy** in the Python bot
2. **Add more sophisticated risk management**
3. **Integrate with real trading APIs**
4. **Implement backtesting capabilities**
5. **Add portfolio management features**
6. **Create custom dashboards**

## Quick Reference

| Component | Default Port | Command |
|-----------|--------------|---------|
| Frontend | 3000 | `npm start` |
| Bot 1 | 5001 | `python valis_bot.py` |
| Bot 2 | 5002 | `python valis_bot.py --port 5002` |
| Bot 3 | 5003 | `python valis_bot.py --port 5003` |

**Remember**: Always start the Python bot before trying to connect from the frontend! 