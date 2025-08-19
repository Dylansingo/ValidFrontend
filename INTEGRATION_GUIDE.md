# VALIS Bot Integration Guide

## 🚀 Quick Integration for Existing Python Bots

This guide shows you how to integrate your existing Python trading bot with the VALIS frontend in just a few steps.

## 📋 What You Need

- Your existing Python trading bot
- Python 3.7+ installed
- Basic knowledge of Python

## 🔧 Integration Methods

### Method 1: Drag & Drop Integration (Recommended)

1. **Open VALIS Frontend**
   - Go to Bot Manager
   - Click "Integrate Bot" button

2. **Upload Your Bot Files**
   - Drag and drop your Python bot files (.py, requirements.txt, etc.)
   - The system will automatically analyze your code

3. **Get Integration Code**
   - Click "Generate Integration Code"
   - Copy the generated code to your bot

4. **Install Dependencies**
   ```bash
   pip install websockets  # For WebSocket integration
   # OR
   pip install flask       # For HTTP integration
   ```

5. **Start Your Bot**
   - Run your bot as usual
   - The VALIS integration will start automatically

6. **Connect from Frontend**
   - Add the bot in VALIS with the connection details
   - Your bot should now appear in the dashboard!

### Method 2: Manual Integration

If you prefer to integrate manually, here's the basic structure:

#### WebSocket Integration
```python
import asyncio
import websockets
import json

class VALISIntegration:
    def __init__(self, host="localhost", port=5001):
        self.host = host
        self.port = port
        self.clients = set()
    
    async def start_server(self):
        server = await websockets.serve(
            self.handle_client, self.host, self.port
        )
        print(f"VALIS Integration started on ws://{self.host}:{self.port}")
        
        # Start your bot logic here
        await self.bot_loop()
    
    async def handle_client(self, websocket, path):
        self.clients.add(websocket)
        print("VALIS frontend connected")
        
        try:
            async for message in websocket:
                data = json.loads(message)
                await self.handle_message(websocket, data)
        except websockets.exceptions.ConnectionClosed:
            print("VALIS frontend disconnected")
        finally:
            self.clients.remove(websocket)
    
    async def broadcast_status(self, status_data):
        if not self.clients:
            return
            
        message = {
            'type': 'status',
            'data': status_data
        }
        
        for client in self.clients:
            try:
                await client.send(json.dumps(message))
            except:
                pass
    
    async def bot_loop(self):
        while True:
            # Get your bot's current status
            status_data = {
                'capital': 100000.0,  # Your bot's capital
                'pnl': 0.0,           # Your bot's P&L
                'status': 'running',   # Your bot's status
                'last_update': '2025-08-19T15:00:00'
            }
            
            # Broadcast to VALIS frontend
            await self.broadcast_status(status_data)
            
            # Wait before next update
            await asyncio.sleep(5)

# Start integration
if __name__ == "__main__":
    integration = VALISIntegration()
    asyncio.run(integration.start_server())
```

#### HTTP Integration
```python
from flask import Flask, jsonify
import threading

app = Flask(__name__)

@app.route('/status')
def get_status():
    return jsonify({
        'capital': 100000.0,  # Your bot's capital
        'pnl': 0.0,           # Your bot's P&L
        'status': 'running',   # Your bot's status
        'last_update': '2025-08-19T15:00:00'
    })

@app.route('/command', methods=['POST'])
def execute_command():
    data = request.get_json()
    command = data.get('command')
    
    if command == 'start':
        # Start your bot
        return jsonify({'status': 'success'})
    elif command == 'stop':
        # Stop your bot
        return jsonify({'status': 'success'})
    
    return jsonify({'status': 'error'})

def start_valis_integration():
    app.run(host='localhost', port=5001)

# Start integration in background
integration_thread = threading.Thread(target=start_valis_integration)
integration_thread.daemon = True
integration_thread.start()

# Your main bot logic here
while True:
    # Your bot code
    time.sleep(1)
```

## 📊 Data Format

Your bot should send data in this format:

### WebSocket Messages
```json
{
  "type": "status",
  "data": {
    "capital": 100000.0,
    "pnl": 2500.0,
    "status": "running",
    "last_update": "2025-08-19T15:00:00",
    "name": "My Trading Bot",
    "host": "localhost",
    "port": 5001
  }
}
```

### HTTP Response
```json
{
  "capital": 100000.0,
  "pnl": 2500.0,
  "status": "running",
  "last_update": "2025-08-19T15:00:00",
  "name": "My Trading Bot",
  "host": "localhost",
  "port": 5001
}
```

## 🔌 Commands

The frontend can send these commands to your bot:

- `start` - Start trading
- `stop` - Stop trading  
- `pause` - Pause trading
- `reset` - Reset to initial state

## 🚨 Troubleshooting

### Common Issues

**1. Port Already in Use**
```
Error: Port 5001 is already in use
```
**Solution**: Use a different port
```python
integration = VALISIntegration(port=5002)
```

**2. WebSocket Connection Failed**
```
WebSocket connection to 'ws://localhost:5001/' failed
```
**Solutions**:
- Check if your bot is running
- Verify the port number matches
- Check firewall settings

**3. Dependencies Missing**
```
ModuleNotFoundError: No module named 'websockets'
```
**Solution**: Install dependencies
```bash
pip install websockets
# OR
pip install flask
```

**4. Bot Not Appearing in Frontend**
- Check if the integration code is running
- Verify connection details in frontend
- Check browser console for errors

### Debug Mode

Enable debug logging in your bot:

```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

## 📈 Advanced Integration

### Custom Data Fields
You can add custom fields to your status data:

```python
status_data = {
    'capital': 100000.0,
    'pnl': 2500.0,
    'status': 'running',
    'last_update': '2025-08-19T15:00:00',
    'custom_field': 'custom_value',
    'strategy': 'mean_reversion',
    'risk_level': 'medium'
}
```

### Real-time Updates
Send updates more frequently for real-time monitoring:

```python
# Update every second for real-time data
await asyncio.sleep(1)
```

### Multiple Bots
Run multiple bots on different ports:

```python
# Bot 1
integration1 = VALISIntegration(port=5001)
asyncio.run(integration1.start_server())

# Bot 2  
integration2 = VALISIntegration(port=5002)
asyncio.run(integration2.start_server())
```

## 🎯 Best Practices

1. **Error Handling**: Always wrap integration code in try-catch blocks
2. **Resource Management**: Properly close connections and clean up resources
3. **Logging**: Add logging for debugging and monitoring
4. **Security**: For production, implement authentication and validation
5. **Performance**: Don't send updates too frequently (5-10 seconds is good)

## 📞 Support

If you encounter issues:

1. Check the troubleshooting section above
2. Review your bot's console output
3. Check the VALIS frontend console for errors
4. Verify all dependencies are installed
5. Test with a simple integration first

## 🚀 Next Steps

After successful integration:

1. **Customize the Dashboard**: Add custom metrics and charts
2. **Implement Alerts**: Set up notifications for important events
3. **Add Historical Data**: Store and display trading history
4. **Risk Management**: Implement stop-loss and position sizing
5. **Backtesting**: Add strategy backtesting capabilities

Your bot is now integrated with VALIS! 🎉 