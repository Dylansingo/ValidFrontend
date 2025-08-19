# VALIS Python Bot Template

This is a Python bot template that can connect to the VALIS Frontend application.

## Features

- **WebSocket Server**: Communicates with the VALIS Frontend
- **Trading Simulation**: Simulates trading activity with realistic data
- **Real-time Updates**: Sends capital, P&L, and trade data every 5 seconds
- **Command Interface**: Responds to start/stop/pause commands from the frontend
- **Multiple Clients**: Supports multiple frontend connections

## Installation

1. **Install Python 3.7+** if you haven't already
2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

## Quick Start

1. **Start the bot**:
   ```bash
   python valis_bot.py
   ```

2. **Connect from VALIS Frontend**:
   - Open the VALIS Frontend
   - Go to Bot Manager
   - Add a new bot with:
     - Host: `localhost`
     - Port: `5001`
     - Protocol: `ws`

## Command Line Options

```bash
python valis_bot.py [OPTIONS]

Options:
  --host HOST     Host to bind to (default: localhost)
  --port PORT     Port to bind to (default: 5001)
  --name NAME     Bot name (default: VALIS Bot)
```

## Examples

**Start on default port 5001:**
```bash
python valis_bot.py
```

**Start on custom port:**
```bash
python valis_bot.py --port 5002
```

**Start with custom name:**
```bash
python valis_bot.py --name "My Trading Bot" --port 5003
```

**Start on different host:**
```bash
python valis_bot.py --host 0.0.0.0 --port 5001
```

## Bot Behavior

The bot simulates a trading strategy that:
- Starts with $100,000 capital
- Simulates market movements every 5 seconds
- Generates random trades occasionally
- Updates P&L based on simulated performance
- Responds to frontend commands

## Frontend Commands

The bot responds to these commands from the VALIS Frontend:
- `start` - Start trading
- `stop` - Stop trading
- `pause` - Pause trading
- `reset` - Reset to initial state

## Troubleshooting

**Port already in use:**
```bash
# Use a different port
python valis_bot.py --port 5002
```

**WebSocket connection failed:**
- Check if the bot is running
- Verify the port number matches in the frontend
- Check firewall settings

**Dependencies missing:**
```bash
pip install websockets
```

## Customization

You can modify the bot to:
- Connect to real trading APIs
- Implement actual trading strategies
- Add more sophisticated risk management
- Include additional data feeds

## Security Notes

- The default configuration binds to localhost only
- For production use, implement proper authentication
- Consider using SSL/TLS for secure connections
- Validate all incoming commands and data

## Support

For issues or questions:
1. Check the console output for error messages
2. Verify your Python version (3.7+ required)
3. Ensure all dependencies are installed
4. Check that the port isn't already in use 